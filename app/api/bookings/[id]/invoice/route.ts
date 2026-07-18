import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateInvoice } from "@/lib/invoice";

// GET /api/bookings/[id]/invoice
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const payment = await prisma.payment.findUnique({ where: { bookingId: params.id } });
  if (!payment || payment.status !== "SUCCESS") {
    return NextResponse.json(
      { error: "Invoice is only available after payment is completed" },
      { status: 400 }
    );
  }

  const invoice = await getOrCreateInvoice(params.id);
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      vendor: { select: { businessName: true, gstNumber: true } },
      lead: { select: { customerName: true, pickupAddress: true, dropAddress: true } },
    },
  });

  return NextResponse.json({ invoice, booking });
}
