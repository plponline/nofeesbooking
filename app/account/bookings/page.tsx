"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function AccountBookingsPage() {
  const searchParams = useSearchParams();
  const leadId = searchParams.get("leadId") || "";

  const [lead, setLead] = useState<any>(null);
  const [responding, setResponding] = useState<string | null>(null);

  async function load() {
    if (!leadId) return;
    const res = await fetch(`/api/leads/${leadId}`);
    setLead(await res.json());
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [leadId]);

  async function respond(quotationId: string, action: "accept" | "reject") {
    setResponding(quotationId);
    await fetch(`/api/customer/quotations/${quotationId}/${action}`, { method: "POST" });
    setResponding(null);
    load();
  }

  if (!leadId) return <div className="p-6 text-red-600">Missing leadId in URL.</div>;
  if (!lead) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Your Booking</h1>
      <p className="text-sm text-gray-500 mb-6">
        {lead.category?.name} · {lead.location?.name} — Status:{" "}
        <span className="font-medium">{lead.status}</span>
      </p>

      {lead.status === "NEW" || lead.status === "BROADCASTING" ? (
        <p className="text-sm text-gray-600">
          We're finding a verified vendor near you. This page updates automatically.
        </p>
      ) : lead.assignedVendor ? (
        <div className="border rounded-lg p-4 mb-4">
          <p className="font-semibold">{lead.assignedVendor.businessName}</p>
          <p className="text-sm text-gray-500">{lead.assignedVendor.phone}</p>
          <p className="text-sm text-gray-500">⭐ {lead.assignedVendor.rating.toFixed(1)}</p>
        </div>
      ) : null}

      {/* Pending quotations would be fetched from a dedicated endpoint in a fuller
          implementation; for now this page shows assignment + vendor contact info,
          and quotation accept/reject can be triggered from the link sent via SMS/WhatsApp. */}
    </div>
  );
}


export default function AccountBookingsPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <AccountBookingsPage />
    </Suspense>
  );
}
