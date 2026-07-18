import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { creditVendorWalletForBooking } from "@/lib/commission";
import { getOrCreateInvoice } from "@/lib/invoice";

// POST /api/payments/verify
// Called by the client immediately after Razorpay Checkout succeeds.
// Body: { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing required payment fields" }, { status: 400 });
  }

  const isValid = verifyRazorpaySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    await prisma.payment.update({
      where: { bookingId },
      data: { status: "FAILED", failureReason: "Signature verification failed" },
    });
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  const payment = await prisma.payment.update({
    where: { bookingId },
    data: {
      status: "SUCCESS",
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    },
  });

  const { vendorAmount, commissionPct } = await creditVendorWalletForBooking(bookingId);
  const invoice = await getOrCreateInvoice(bookingId);

  return NextResponse.json({ verified: true, payment, vendorAmount, commissionPct, invoice });
}
