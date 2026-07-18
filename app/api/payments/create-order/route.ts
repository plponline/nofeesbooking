import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";

// POST /api/payments/create-order
// Body: { bookingId: string }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { bookingId } = body;

  if (!bookingId) return NextResponse.json({ error: "bookingId is required" }, { status: 400 });

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  const order = await createRazorpayOrder(booking.finalAmount, `booking_${booking.id}`);

  await prisma.payment.upsert({
    where: { bookingId },
    create: {
      bookingId,
      amount: booking.finalAmount,
      method: "RAZORPAY",
      status: "PENDING",
      razorpayOrderId: order.id,
    },
    update: { razorpayOrderId: order.id, status: "PENDING" },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  });
}
