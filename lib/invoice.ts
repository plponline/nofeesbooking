import { prisma } from "@/lib/prisma";

const GST_PERCENT = 18; // standard GST slab for logistics/transport services in India

/**
 * Generates a sequential, human-readable invoice number like NFB-2026-000123.
 */
async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count();
  return `NFB-${year}-${String(count + 1).padStart(6, "0")}`;
}

/**
 * Creates (or returns the existing) Invoice for a completed/paid Booking.
 * Called right after a booking's Payment status flips to SUCCESS.
 */
export async function getOrCreateInvoice(bookingId: string) {
  const existing = await prisma.invoice.findUnique({ where: { bookingId } });
  if (existing) return existing;

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error("Booking not found");

  const gstAmount = Math.round((booking.finalAmount * GST_PERCENT) / 100);
  const totalAmount = booking.finalAmount + gstAmount;

  return prisma.invoice.create({
    data: {
      bookingId,
      invoiceNumber: await generateInvoiceNumber(),
      amount: booking.finalAmount,
      gstAmount,
      totalAmount,
    },
  });
}
