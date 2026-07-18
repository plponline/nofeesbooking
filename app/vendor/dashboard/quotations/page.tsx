"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function VendorQuotationPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const leadId = searchParams.get("leadId") || "";

  const [amount, setAmount] = useState(0);
  const [laborCharge, setLaborCharge] = useState(0);
  const [distanceCharge, setDistanceCharge] = useState(0);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAmount(laborCharge + distanceCharge);
  }, [laborCharge, distanceCharge]);

  async function handleSend() {
    setSaving(true);
    setError("");
    const res = await fetch("/api/vendor/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId,
        vendorId,
        amount,
        breakdown: { distanceCharge, laborCharge },
        notes,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setSent(true);
  }

  if (!vendorId || !leadId) {
    return <div className="p-6 text-red-600">Missing vendorId or leadId in URL.</div>;
  }

  if (sent) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Quotation Sent ✅</h1>
        <p className="text-gray-600">The customer has been notified and can now accept or reject it.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Send Quotation</h1>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Distance / Transport Charge (₹)</label>
        <input
          type="number"
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={distanceCharge}
          onChange={(e) => setDistanceCharge(Number(e.target.value))}
        />
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Labor / Packing Charge (₹)</label>
        <input
          type="number"
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={laborCharge}
          onChange={(e) => setLaborCharge(Number(e.target.value))}
        />
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Notes for customer</label>
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Includes 2 helpers, packing material, and insurance up to ₹50,000"
        />
      </div>

      <div className="border-t pt-3 mb-4 flex justify-between font-semibold">
        <span>Total Quote</span>
        <span>₹{amount}</span>
      </div>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      <button
        onClick={handleSend}
        disabled={saving || amount <= 0}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Sending..." : "Send Quotation to Customer"}
      </button>
    </div>
  );
}


export default function VendorQuotationPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorQuotationPage />
    </Suspense>
  );
}
