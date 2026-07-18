/**
 * Dispatch worker - run this as a SEPARATE long-running process
 * (e.g. `node workers/dispatchWorker.js` on a small VPS process manager
 * like PM2, or a Railway/Render background worker), NOT inside the
 * Next.js request/response cycle.
 *
 * Start command (after build): `node -r ts-node/register workers/dispatchWorker.ts`
 */
import { Worker } from "bullmq";
import { prisma } from "@/lib/prisma";
import { broadcastLeadToNextBatch } from "@/lib/dispatch";
import { scheduleOfferExpiryCheck } from "@/lib/queue";

const redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");

const connection = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port || 6379),
  username: redisUrl.username || undefined,
  password: redisUrl.password || undefined,
  maxRetriesPerRequest: null as null,
};

const OFFER_TTL_MS = 90 * 1000;

// Handles the initial broadcast when a Lead is created
new Worker(
  "lead-dispatch",
  async (job) => {
    const { leadId } = job.data;
    const result = await broadcastLeadToNextBatch(leadId);
    if (result.broadcastCount > 0) {
      await scheduleOfferExpiryCheck(leadId, OFFER_TTL_MS);
    } else {
      // No eligible vendors found at all - mark lead for manual admin attention
      await prisma.lead.update({ where: { id: leadId }, data: { status: "EXPIRED" } });
    }
    console.log(`[dispatch] Lead ${leadId}: broadcast to ${result.broadcastCount} vendor(s)`);
  },
  { connection }
);

// Handles cascading to the next batch if nobody accepted within the TTL
new Worker(
  "offer-expiry",
  async (job) => {
    const { leadId } = job.data;

    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead || lead.status !== "BROADCASTING") return; // already assigned/cancelled elsewhere

    const expiredNow = await prisma.leadOffer.updateMany({
      where: { leadId, status: "PENDING", expiresAt: { lte: new Date() } },
      data: { status: "EXPIRED" },
    });

    if (expiredNow.count > 0) {
      const result = await broadcastLeadToNextBatch(leadId);
      if (result.broadcastCount > 0) {
        await scheduleOfferExpiryCheck(leadId, OFFER_TTL_MS);
      } else {
        await prisma.lead.update({ where: { id: leadId }, data: { status: "EXPIRED" } });
        // TODO (Module 10): notify admin - "Lead {leadId} has no available vendors"
      }
    }

    console.log(`[offer-expiry] Lead ${leadId}: expired ${expiredNow.count} offer(s)`);
  },
  { connection }
);

console.log("Dispatch worker started. Listening on queues: lead-dispatch, offer-expiry");
