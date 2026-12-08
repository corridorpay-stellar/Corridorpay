import { Queue } from "bullmq";
import { redis } from "./connection.js";
export const payoutEventQueue = new Queue("payout-events", { connection: redis });
export async function enqueuePayoutEvent(publicId: string, anchorStatus: string, payload: Record<string, unknown>) {
  await payoutEventQueue.add("status-changed", { publicId, anchorStatus, payload }, {
    attempts: 5, backoff: { type: "exponential", delay: 2_000 }, removeOnComplete: 1000, removeOnFail: 5000
  });
}
