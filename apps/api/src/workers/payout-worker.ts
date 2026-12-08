import { Worker } from "bullmq";
import { redis } from "../queue/connection.js";
import { db } from "../db/client.js";
import { payoutEvents } from "../db/schema.js";
import { logger } from "../config/logger.js";

// Persist status changes asynchronously. The worker never invents or upgrades a payout state;
// only a status returned by the configured anchor is submitted by the API.
export const payoutWorker = new Worker("payout-events", async (job) => {
  if (job.name !== "status-changed") return;
  await db.insert(payoutEvents).values({
    publicId: String(job.data.publicId),
    anchorStatus: String(job.data.anchorStatus),
    payload: job.data.payload ?? {}
  });
  logger.info({ publicId: job.data.publicId, anchorStatus: job.data.anchorStatus }, "payout status event persisted");
}, { connection: redis, concurrency: 4 });

payoutWorker.on("failed", (job, error) => logger.error({ jobId: job?.id, err: error }, "payout event job failed"));
