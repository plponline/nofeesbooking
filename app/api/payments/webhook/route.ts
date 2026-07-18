import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { creditVendorWalletForBooking } from "@/lib/commission";

/**
 * Server-to-server webhook - configured in the Razorpay dashboard.
 * This is the authoritative confirmation path (in addition to the
 * client-side /api/payments/verify call) in case the customer closes
 * their browser right after paying before the client-side call fires.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "payment.captured") {
    const orderId = event.payload.payment.entity.order_id;
    const paymentId = event.payload.payment.entity.id;

    const payment = await prisma.payment.findFirst({ where: { razorpayOrderId: orderId } });
    if (payment && payment.status !== "SUCCESS") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", razorpayPaymentId: paymentId },
      });
      await creditVendorWalletForBooking(payment.bookingId);
    }
  }

  if (event.event === "payment.failed") {
    const orderId = event.payload.payment.entity.order_id;
    const payment = await prisma.payment.findFirst({ where: { razorpayOrderId: orderId } });
    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", failureReason: event.payload.payment.entity.error_description },
      });
    }
  }

  return NextResponse.json({ received: true });
}
