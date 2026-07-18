"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface Offer {
  id: string;
  expiresAt: string;
  lead: {
    customerName: string;
    pickupAddress: string;
    dropAddress: string | null;
    category: { name: string };
    location: { name: string };
  };
}

function VendorOffersPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [offers, setOffers] = useState<Offer[]>([]);
  const [responding, setResponding] = useState<string | null>(null);

  async function load() {
    if (!vendorId) return;
    const res = await fetch(`/api/vendor/offers?vendorId=${vendorId}`);
    setOffers(await res.json());
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000); // poll every 5s for new offers
    return () => clearInterval(interval);
  }, [vendorId]);

  async function respond(offerId: string, action: "accept" | "reject") {
    setResponding(offerId);
    await fetch(`/api/vendor/offers/${offerId}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorId }),
    });
    setResponding(null);
    load();
  }

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">New Job Offers</h1>

      {offers.length === 0 ? (
        <p className="text-gray-500 text-sm">No new offers right now. We'll notify you instantly.</p>
      ) : (
        <div className="space-y-4">
          {offers.map((o) => (
            <div key={o.id} className="border rounded-lg p-4">
              <p className="font-semibold">{o.lead.category.name}</p>
              <p className="text-sm text-gray-500 mb-2">{o.lead.location.name}</p>
              <p className="text-sm">
                <strong>Pickup:</strong> {o.lead.pickupAddress}
              </p>
              {o.lead.dropAddress && (
                <p className="text-sm">
                  <strong>Drop:</strong> {o.lead.dropAddress}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                Expires at {new Date(o.expiresAt).toLocaleTimeString()}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => respond(o.id, "accept")}
                  disabled={responding === o.id}
                  className="bg-green-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
                >
                  Accept
                </button>
                <button
                  onClick={() => respond(o.id, "reject")}
                  disabled={responding === o.id}
                  className="border px-4 py-2 rounded-md text-sm disabled:opacity-50"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export default function VendorOffersPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorOffersPage />
    </Suspense>
  );
}
