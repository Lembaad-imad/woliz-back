import crypto from "crypto";
import { redis } from "../../lib/redis.js";

const TRACKED_FIELDS = [
  "price", "stock", "size", "packaging",
  "image", "brandId", "categoryId", "name", "description", "barcode",
];

function hashField(value) {
  return crypto.createHash("sha1").update(JSON.stringify(value ?? null)).digest("hex");
}

// Redis key layout: supplier:<scopeKey>:sku:<sku> -> hash of { field: hash }
// stored as a single JSON blob per sku to keep it to one HGET per product
function keyFor(scopeKey) {
  return `snapshot:${scopeKey}`;
}

export async function diffAgainstSnapshot(scopeKey, currentSnapshot) {
  const redisKey = keyFor(scopeKey);
  const previousRaw = await redis.hgetall(redisKey); // { sku: JSON string of field hashes }

  const added = [];
  const changed = [];
  const seen = new Set();
  const pipeline = redis.pipeline();

  for (const [sku, ext] of currentSnapshot.entries()) {
    seen.add(sku);

    const newFieldHashes = {};
    for (const field of TRACKED_FIELDS) {
      newFieldHashes[field] = hashField(ext[field]);
    }

    const prevRaw = previousRaw[sku];
    if (!prevRaw) {
      added.push(sku);
      pipeline.hset(redisKey, sku, JSON.stringify(newFieldHashes));
      continue;
    }

    const prevFieldHashes = JSON.parse(prevRaw);
    let anyChanged = false;
    for (const field of TRACKED_FIELDS) {
      if (prevFieldHashes[field] !== newFieldHashes[field]) {
        changed.push({ sku, field });
        anyChanged = true;
      }
    }
    if (anyChanged) {
      pipeline.hset(redisKey, sku, JSON.stringify(newFieldHashes));
    }
  }

  const removed = Object.keys(previousRaw).filter((sku) => !seen.has(sku));
  if (removed.length) pipeline.hdel(redisKey, ...removed);

  await pipeline.exec();

  return { added, changed, removed };
}

// Call this if a zone is deleted/deactivated, so stale snapshots don't linger in Redis
export async function clearSnapshot(scopeKey) {
  await redis.del(keyFor(scopeKey));
}