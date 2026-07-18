"use client";

import { useState } from "react";
import Link from "next/link";

interface LeadWithBooking {
  id: string;
  status: string;
  createdAt: string;
  category: { name: string };
  location: { name: string };
  assignedVendor: { businessName: string; phone: string; rating: number } | null;
  booking: {
    id: string;
    status: string;
    finalAmount: number;
    payment: { status: string } | null;
    invoice: { invoiceNumber: string } | null;
    review: { rating: number } | null;
  } | null;
}

export default function CustomerDashboardPage() {
  const [phone, setPhone] = useState("");
  const [submittedPhone, setSubmittedPhone] = useState("");
  const [leads, setLeads] = useState<LeadWithBooking[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleLookup() {
    setLoading(true);
    setSubmittedPhone(phone);
    const res = await fetch(`/api/customer/bookings?phone=${phone}`);
    setLeads(await res.json());
    setLoading(false);
  }

  if (!submittedPhone) {
    return (
      <div className="max-w-sm mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">My Bookings</h1>
        <label className="text-sm font-medium block mb-1">Enter your phone number</label>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm mb-4"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="9999999999"
        />
        <button
          onClick={handleLookup}
          disabled={!phone || loading}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {loading ? "Loading..." : "View My Bookings"}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">My Bookings</h1>

      {leads.length === 0 ? (
        <p className="text-gray-500 text-sm">No bookings found for this phone number.</p>
      ) : (
        <div className="space-y-4">
          {leads.map((l) => (
            <div key={l.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold">{l.category.name}</p>
                  <p className="text-sm text-gray-500">{l.location.name}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">{l.status}</span>
              </div>

              {l.assignedVendor && (
                <p className="text-sm text-gray-600 mb-2">
                  Vendor: {l.assignedVendor.businessName} · {l.assignedVendor.phone}
                </p>
              )}

              {l.booking && (
                <div className="flex flex-wrap gap-3 text-sm mt-2">
                  <span>Amount: ₹{l.booking.finalAmount.toLocaleString()}</span>
                  <span>
                    Payment:{" "}
                    <span
                      className={
                        l.booking.payment?.status === "SUCCESS" ? "text-green-600" : "text-yellow-600"
                      }
                    >
                      {l.booking.payment?.status || "PENDING"}
                    </span>
                  </span>

                  {l.booking.payment?.status !== "SUCCESS" && (
                    <Link href={`/account/payment?bookingId=${l.booking.id}`} className="text-blue-600">
                      Pay Now
                    </Link>
                  )}

                  {l.booking.invoice && (
                    <Link href={`/account/invoices/${l.booking.id}`} className="text-blue-600">
                      View Invoice
                    </Link>
                  )}

                  {l.booking.status === "IN_PROGRESS" && (
                    <Link href={`/account/tracking?bookingId=${l.booking.id}`} className="text-blue-600">
                      Track Live
                    </Link>
                  )}

                  {l.booking.status === "COMPLETED" && !l.booking.review && (
                    <Link href={`/account/reviews?bookingId=${l.booking.id}`} className="text-blue-600">
                      Leave a Review
                    </Link>
                  )}

                  {l.booking.review && <span>Your rating: {"★".repeat(l.booking.review.rating)}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
