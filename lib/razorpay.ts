import Razorpay from "razorpay";
import crypto from "crypto";

let _razorpay: Razorpay | null = null;

/**
 * Lazily creates the Razorpay client on first use (at request time),
 * instead of at module-import time. This prevents Next.js's build-time
 * "Collecting page data" step from crashing when RAZORPAY_KEY_ID /
 * RAZORPAY_KEY_SECRET aren't available as build-time env vars.
 */
function getRazorpay(): Razorpay {
  if (!_razorpay) {
    _razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return _razorpay;
}

/**
 * Creates a Razorpay order for a booking's final amount.
 * Amount must be passed in paise (₹1 = 100 paise).
 */
export async function createRazorpayOrder(amountInRupees: number, receipt: string) {
  return getRazorpay().orders.create({
    amount: Math.round(amountInRupees * 100),
    currency: "INR",
    receipt,
  });
}

/**
 * Verifies the signature returned by Razorpay Checkout on the client
 * after a successful payment, per Razorpay's documented HMAC scheme.
 */
export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return expected === signature;
}

/**
 * Verifies the signature on incoming Razorpay webhook payloads
 * (different secret from the checkout flow - the webhook secret
 * configured in the Razorpay dashboard).
 */
export function verifyRazorpayWebhookSignature(rawBody: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest("hex");

  return expected === signature;
}
