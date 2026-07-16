import { Queue } from "bullmq";
import { connection } from "../lib/redis.js";

export const pollQueue = new Queue("zone-poll", { connection });
export const ingestQueue = new Queue("zone-ingest", { connection });
export const maintenanceQueue = new Queue("zone-maintenance", { connection });