"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const NEXT_STATUS: Record<string, string[]> = {
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
};

function VendorBookingsPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [bookings, setBookings] = useState<any[]>([]);
  const [updating, setUpdating] = useState<string | null>(null);

  async function load() {
    if (!vendorId) return;
    const res = await fetch(`/api/bookings?vendorId=${vendorId}`);
    setBookings(await res.json());
  }

  useEffect(() => {
    load();
  }, [vendorId]);

  async function updateStatus(bookingId: string, status: string) {
    setUpdating(bookingId);
    await fetch(`/api/bookings/${bookingId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setUpdating(null);
    load();
  }

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">My Bookings</h1>

      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="border rounded-lg p-4 bg-white">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold">{b.lead.category.name}</p>
                <p className="text-sm text-gray-500">{b.lead.location.name}</p>
              </div>
              <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">{b.status}</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">Amount: ₹{b.finalAmount.toLocaleString()}</p>

            {(NEXT_STATUS[b.status] || []).length > 0 && (
              <div className="flex gap-2">
                {NEXT_STATUS[b.status].map((nextStatus) => (
                  <button
                    key={nextStatus}
                    onClick={() => updateStatus(b.id, nextStatus)}
                    disabled={updating === b.id}
                    className={`px-3 py-1.5 rounded-md text-xs disabled:opacity-50 ${
                      nextStatus === "CANCELLED"
                        ? "border border-red-300 text-red-600"
                        : "bg-blue-600 text-white"
                    }`}
                  >
                    Mark {nextStatus.replace("_", " ")}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


export default function VendorBookingsPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorBookingsPage />
    </Suspense>
  );
}
