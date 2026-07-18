import { prisma } from "@/lib/prisma";

const DEFAULT_COMMISSION_PCT = 10;

/**
 * Looks up the platform commission percentage configured for a category
 * (falls back to DEFAULT_COMMISSION_PCT if the admin hasn't set one).
 */
export async function getCommissionPct(categoryId: string): Promise<number> {
  const setting = await prisma.commissionSetting.findUnique({ where: { categoryId } });
  return setting?.commissionPct ?? DEFAULT_COMMISSION_PCT;
}

/**
 * Splits a payment amount into platform commission + vendor payout amount.
 */
export function splitCommission(amount: number, commissionPct: number) {
  const commissionAmount = Math.round((amount * commissionPct) / 100);
  const vendorAmount = amount - commissionAmount;
  return { commissionAmount, vendorAmount };
}

/**
 * Credits the vendor's wallet with their share of a successful payment,
 * after deducting platform commission. Called from the payment verify /
 * webhook handlers once a payment is confirmed SUCCESS.
 */
export async function creditVendorWalletForBooking(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { lead: true, vendor: true },
  });
  if (!booking) throw new Error("Booking not found");

  const commissionPct = await getCommissionPct(booking.lead.categoryId);
  const { vendorAmount } = splitCommission(booking.finalAmount, commissionPct);

  const newBalance = booking.vendor.walletBalance + vendorAmount;

  await prisma.$transaction([
    prisma.vendor.update({
      where: { id: booking.vendorId },
      data: { walletBalance: newBalance },
    }),
    prisma.walletTransaction.create({
      data: {
        vendorId: booking.vendorId,
        type: "CREDIT",
        amount: vendorAmount,
        reason: `Payment received for booking #${booking.id} (${commissionPct}% commission deducted)`,
        referenceId: booking.id,
        balanceAfter: newBalance,
      },
    }),
  ]);

  return { vendorAmount, commissionPct };
}
