import { Queue } from "bullmq";

const redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");

const connection = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port || 6379),
  username: redisUrl.username || undefined,
  password: redisUrl.password || undefined,
  maxRetriesPerRequest: null as null,
  // Don't try to connect the moment this module is imported (e.g. during
  // `next build` static generation) — only connect when a job is actually
  // added/processed. Prevents noisy ECONNREFUSED spam when REDIS_URL isn't
  // configured yet (e.g. no Redis available on shared hosting).
  lazyConnect: true,
  retryStrategy: () => null, // don't keep retrying forever if Redis is unreachable
};

export const dispatchQueue = new Queue("lead-dispatch", { connection });
export const offerExpiryQueue = new Queue("offer-expiry", { connection });

/**
 * Enqueues the initial broadcast job for a freshly created Lead.
 */
export async function enqueueLeadDispatch(leadId: string) {
  await dispatchQueue.add("broadcast", { leadId }, { removeOnComplete: true });
}

/**
 * Schedules a delayed job to check/expire a specific offer once its TTL elapses.
 * The worker (see workers/dispatchWorker.ts) picks this up and cascades to the
 * next batch of vendors if nobody accepted in time.
 */
export async function scheduleOfferExpiryCheck(leadId: string, delayMs: number) {
  await offerExpiryQueue.add(
    "check-expiry",
    { leadId },
    { delay: delayMs, removeOnComplete: true }
  );
}
