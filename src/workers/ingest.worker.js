import { Worker } from "bullmq";
import { connection } from "../lib/redis.js";
import { ingestSupplierData } from "../modules/product/services/product.service.js";
import { pollLogger } from "../shared/utils/logBuffer.js";

export const ingestWorker = new Worker(
  "zone-ingest",
  async (job) => {
    const { zoneId, supplierId, currentSnapshot, diff } = job.data;
    const snapshotMap = new Map(Object.entries(currentSnapshot));

    pollLogger.info(`[ingest] zone ${zoneId} — ingesting ${snapshotMap.size} product(s)`);
    await ingestSupplierData({ supplierId, zoneId, currentSnapshot: snapshotMap, diff });
    pollLogger.info(`[ingest] zone ${zoneId} — done`);
  },
  { connection, concurrency: 5 }
);

ingestWorker.on("failed", (job, err) => {
  pollLogger.error(`[ingest] zone ${job?.data?.zoneId} failed: ${err.message}`);
});