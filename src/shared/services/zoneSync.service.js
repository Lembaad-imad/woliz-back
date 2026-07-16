import { pollQueue } from "../../queues/index.js";
import { clearSnapshot } from "./diff.service.js";
import { pollLogger } from "../utils/logBuffer.js";

export async function syncZonePollJobs(db) {
  const { Zone } = db;

  const activeZones = await Zone.findAll({
    where: { status: "actif" },
    attributes: ["id", "endpoint"],
  });
  const activeZonesWithEndpoint = activeZones.filter((z) => z.endpoint);

  for (const zone of activeZonesWithEndpoint) {
    await pollQueue.add(
      "poll-zone",
      { zoneId: zone.id },
      { jobId: `poll:zone:${zone.id}`, repeat: { every: 10_000 }, removeOnComplete: 50, removeOnFail: 50 }
    );
  }
  pollLogger.info(`[zoneSync] ${activeZonesWithEndpoint.length} active zone(s) scheduled`);

  const validIds = new Set(activeZonesWithEndpoint.map((z) => z.id));
  const repeatables = await pollQueue.getRepeatableJobs();

  for (const job of repeatables) {
    const match = job.id?.match(/^poll:zone:(\d+)$/);
    if (match && !validIds.has(Number(match[1]))) {
      await pollQueue.removeRepeatableByKey(job.key);
      await clearSnapshot(`zone:${match[1]}`);
      pollLogger.warn(`[zoneSync] removed stale job for zone ${match[1]}`);
    }
  }
}