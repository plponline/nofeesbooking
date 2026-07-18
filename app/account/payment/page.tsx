"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Script from "next/script";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function PaymentPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") || "";
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "failed">("idle");

  async function handlePay() {
    setStatus("processing");

    const orderRes = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
    });
    const order = await orderRes.json();

    const rzp = new window.Razorpay({
      key: order.razorpayKeyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "No Fees Booking",
      description: "Packers & Movers Service Payment",
      handler: async function (response: any) {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        setStatus(verifyRes.ok ? "success" : "failed");
      },
      modal: {
        ondismiss: () => setStatus("idle"),
      },
    });

    rzp.open();
  }

  if (!bookingId) return <div className="p-6 text-red-600">Missing bookingId in URL.</div>;

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="max-w-md mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-6">Complete Your Payment</h1>

        {status === "success" && (
          <p className="text-green-600 font-medium">Payment successful! Your booking is confirmed.</p>
        )}
        {status === "failed" && (
          <p className="text-red-600 font-medium">Payment verification failed. Please try again.</p>
        )}

        {status !== "success" && (
          <button
            onClick={handlePay}
            disabled={status === "processing"}
            className="bg-blue-600 text-white px-6 py-3 rounded-md text-sm disabled:opacity-50"
          >
            {status === "processing" ? "Opening Checkout..." : "Pay Now"}
          </button>
        )}
      </div>
    </>
  );
}


export default function PaymentPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <PaymentPage />
    </Suspense>
  );
}
