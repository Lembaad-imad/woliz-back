import "../workers/poll.worker.js";
import "../workers/ingest.worker.js";
import "../workers/maintenance.worker.js";
import { syncZonePollJobs } from "../shared/services/zoneSync.service.js";
import { scheduleMaintenance } from "../workers/maintenance.worker.js";

export async function initQueueSystem(db) {
  await syncZonePollJobs(db);
  await scheduleMaintenance();
  console.log("[queues] zone poll/ingest/maintenance workers started");
}