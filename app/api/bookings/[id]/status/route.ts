import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";

// POST /api/bookings/[id]/status
// Body: { status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED", cancelReason?: string }
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { status, cancelReason } = body;

  const validTransitions: Record<string, string[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
    IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  };

  const booking = await prisma.booking.findUnique({ where: { id: params.id } });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  const allowedNext = validTransitions[booking.status] || [];
  if (!allowedNext.includes(status)) {
    return NextResponse.json(
      { error: `Cannot move booking from ${booking.status} to ${status}` },
      { status: 409 }
    );
  }

  const updated = await prisma.booking.update({
    where: { id: params.id },
    data: {
      status,
      startedAt: status === "IN_PROGRESS" ? new Date() : booking.startedAt,
      completedAt: status === "COMPLETED" ? new Date() : booking.completedAt,
      cancelReason: status === "CANCELLED" ? cancelReason : booking.cancelReason,
    },
  });

  if (status === "COMPLETED") {
    await prisma.$transaction([
      prisma.lead.update({ where: { id: booking.leadId }, data: { status: "COMPLETED" } }),
      prisma.vendor.update({
        where: { id: booking.vendorId },
        data: { totalCompletedJobs: { increment: 1 } },
      }),
    ]);
    // TODO (Module 5): trigger payout/commission calculation
    // TODO (Module 10): prompt customer for a review
    const lead = await prisma.lead.findUnique({ where: { id: booking.leadId } });
    if (lead) {
      await sendNotification({
        phone: lead.customerPhone,
        templateKey: "booking_completed",
        channel: "SMS",
      });

      // Referral reward: first completed booking for a referred phone number
      const pendingReferral = await prisma.referral.findFirst({
        where: { refereePhone: lead.customerPhone, status: "PENDING" },
      });
      if (pendingReferral) {
        await prisma.referral.update({
          where: { id: pendingReferral.id },
          data: { status: "REWARDED", rewardedAt: new Date() },
        });
        // NOTE: reward is credited as platform wallet/coupon credit - wire to a
        // CustomerWallet model if cash rewards (vs. discount coupons) are needed.
      }
    }
  }

  return NextResponse.json(updated);
}
