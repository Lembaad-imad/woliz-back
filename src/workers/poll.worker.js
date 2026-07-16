import { Worker } from "bullmq";
import { connection } from "../lib/redis.js";
import models from "../models/index.js";
import { fetchZoneSnapshot } from "../shared/services/zoneFetch.service.js";
import { diffAgainstSnapshot } from "../shared/services/diff.service.js";
import { ingestQueue } from "../queues/index.js";
import { pollLogger } from "../shared/utils/logBuffer.js";

const { Zone } = models;

export const pollWorker = new Worker(
  "zone-poll",
  async (job) => {
    const { zoneId } = job.data;

    const zone = await Zone.findByPk(zoneId, {
      include: [{ association: "ville", include: [{ association: "partenaire" }] }],
    });
    if (!zone || zone.status !== "actif" || !zone.endpoint) {
      pollLogger.warn(`[poll] zone ${zoneId} skipped (inactive or no endpoint)`);
      return { zoneId, skipped: true };
    }

    pollLogger.info(`[poll] zone ${zoneId} (${zone.name}) -> ${zone.endpoint}`);

    const currentSnapshot = await fetchZoneSnapshot(zone.endpoint);
    const diff = await diffAgainstSnapshot(`zone:${zoneId}`, currentSnapshot);

    const hasChanges = diff.added.length || diff.changed.length || diff.removed.length;
    if (!hasChanges) {
      pollLogger.info(`[poll] zone ${zoneId} — no changes detected`);
      return { zoneId, changes: 0 };
    }

    if (diff.added.length) pollLogger.info(`[poll] zone ${zoneId} + ${diff.added.length} produit(s) ajouté(s)`);
    if (diff.removed.length) pollLogger.info(`[poll] zone ${zoneId} - ${diff.removed.length} produit(s) supprimé(s)`);
    if (diff.changed.length) pollLogger.info(`[poll] zone ${zoneId} ~ ${diff.changed.length} produit(s) modifié(s)`);

    const neededSkus = new Set([...diff.added, ...diff.changed.map((c) => c.sku)]);
    const trimmedSnapshot = Object.fromEntries(
      [...currentSnapshot.entries()].filter(([sku]) => neededSkus.has(sku))
    );

    await ingestQueue.add(
      "ingest",
      { zoneId, supplierId: zone.ville.partenaire.id, currentSnapshot: trimmedSnapshot, diff },
      { removeOnComplete: 50, removeOnFail: 50 }
    );

    return { zoneId, changes: neededSkus.size + diff.removed.length };
  },
  { connection, concurrency: 10, lockDuration: 15_000 }
);

pollWorker.on("failed", (job, err) => {
  pollLogger.error(`[poll] zone ${job?.data?.zoneId} failed: ${err.message}`);
});