import { Worker } from "bullmq";
import { connection } from "../lib/redis.js";
import { maintenanceQueue } from "../queues/index.js";
import { syncZonePollJobs } from "../shared/services/zoneSync.service.js";
import models from "../models/index.js";
import { pollLogger } from "../shared/utils/logBuffer.js";

export const maintenanceWorker = new Worker(
  "zone-maintenance",
  async () => {
    pollLogger.info("[maintenance] syncing zone poll jobs");
    await syncZonePollJobs(models); 
    pollLogger.info("[maintenance] sync complete");
  },
  { connection, concurrency: 1 }
);

export async function scheduleMaintenance() {
  await maintenanceQueue.add(
    "sync-zones",
    {},
    { jobId: "sync-zones-recurring", repeat: { every: 5 * 60_000 }, removeOnComplete: 10, removeOnFail: 10 }
  );
}