import { prisma } from "@/lib/prisma";
import { haversineDistanceKm } from "@/lib/distance";
import { sendNotification } from "@/lib/notifications";

const OFFER_TTL_SECONDS = 90; // vendor gets 90s to accept/reject before it expires
const BATCH_SIZE = 5; // broadcast to nearest 5 vendors first, cascade if all reject/expire

/**
 * Finds vendors eligible for a Lead:
 * - APPROVED KYC + isActive
 * - Serves the Lead's category
 * - Serves the Lead's location (or the location's parent city)
 * Then ranks by distance (if vendor location data / pickup coords available)
 * and returns the next BATCH_SIZE vendors that don't already have a PENDING/ACCEPTED offer.
 */
export async function findEligibleVendors(leadId: string) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { location: true },
  });
  if (!lead) return [];

  const cityId = lead.location.type === "CITY" ? lead.location.id : lead.location.parentCityId;

  const candidateVendors = await prisma.vendor.findMany({
    where: {
      kycStatus: "APPROVED",
      isActive: true,
      categories: { some: { categoryId: lead.categoryId } },
      serviceAreas: {
        some: { locationId: { in: [lead.locationId, cityId].filter(Boolean) as string[] } },
      },
      // exclude vendors who already have any offer (pending/accepted) for this lead
      offers: { none: { leadId } },
    },
    take: 50,
  });

  // Rank: vendors with known pickup coords sorted nearest-first; others appended after,
  // sorted by rating as a fallback signal.
  const ranked = candidateVendors
    .map((v) => ({
      vendor: v,
      distanceKm:
        lead.pickupLat != null && lead.pickupLng != null
          ? null // vendor doesn't carry lat/lng in this schema yet - hook up VendorLocation/live GPS in Module 6
          : null,
    }))
    .sort((a, b) => (b.vendor.rating ?? 0) - (a.vendor.rating ?? 0));

  return ranked.slice(0, BATCH_SIZE).map((r) => r.vendor);
}

/**
 * Creates PENDING LeadOffer rows for the next batch of eligible vendors
 * and flips the Lead's status to BROADCASTING.
 * Call this on lead creation, and again whenever a batch's offers all
 * reject/expire (handled by the dispatch worker's cascade logic).
 */
export async function broadcastLeadToNextBatch(leadId: string) {
  const vendors = await findEligibleVendors(leadId);
  if (vendors.length === 0) return { broadcastCount: 0 };

  const expiresAt = new Date(Date.now() + OFFER_TTL_SECONDS * 1000);

  await prisma.$transaction([
    prisma.leadOffer.createMany({
      data: vendors.map((v) => ({ leadId, vendorId: v.id, expiresAt })),
      skipDuplicates: true,
    }),
    prisma.lead.update({ where: { id: leadId }, data: { status: "BROADCASTING" } }),
  ]);

  // Push FCM/WhatsApp notification to each vendor - "New job available near you"
  for (const v of vendors) {
    await sendNotification({
      phone: v.phone,
      userId: v.userId,
      templateKey: "new_lead_offer",
      channel: "PUSH",
    }).catch(() => null);
  }

  return { broadcastCount: vendors.length, expiresAt };
}

/**
 * Called when a vendor accepts an offer. Assigns the lead, marks the
 * accepted offer ACCEPTED, and expires every other PENDING offer for
 * the same lead so no two vendors can accept the same job.
 */
export async function acceptOffer(offerId: string, vendorId: string) {
  const offer = await prisma.leadOffer.findUnique({ where: { id: offerId } });
  if (!offer || offer.vendorId !== vendorId) throw new Error("Offer not found");
  if (offer.status !== "PENDING") throw new Error("Offer is no longer available");
  if (new Date() > offer.expiresAt) throw new Error("Offer has expired");

  await prisma.$transaction([
    prisma.leadOffer.update({
      where: { id: offerId },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    }),
    prisma.leadOffer.updateMany({
      where: { leadId: offer.leadId, status: "PENDING", id: { not: offerId } },
      data: { status: "EXPIRED", respondedAt: new Date() },
    }),
    prisma.lead.update({
      where: { id: offer.leadId },
      data: { status: "ASSIGNED", assignedVendorId: vendorId },
    }),
  ]);
}

/**
 * Called when a vendor explicitly rejects. If it was the last pending
 * offer in the current batch, triggers the next cascade batch.
 */
export async function rejectOffer(offerId: string, vendorId: string) {
  const offer = await prisma.leadOffer.findUnique({ where: { id: offerId } });
  if (!offer || offer.vendorId !== vendorId) throw new Error("Offer not found");

  await prisma.leadOffer.update({
    where: { id: offerId },
    data: { status: "REJECTED", respondedAt: new Date() },
  });

  const stillPending = await prisma.leadOffer.count({
    where: { leadId: offer.leadId, status: "PENDING" },
  });

  if (stillPending === 0) {
    const lead = await prisma.lead.findUnique({ where: { id: offer.leadId } });
    if (lead && lead.status === "BROADCASTING") {
      await broadcastLeadToNextBatch(offer.leadId);
    }
  }
}
