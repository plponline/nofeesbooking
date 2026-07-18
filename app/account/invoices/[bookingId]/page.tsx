"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import InvoiceView from "@/components/InvoiceView";

export default function InvoicePage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/bookings/${bookingId}/invoice`)
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) {
          setError(json.error);
          return;
        }
        setData(json);
      });
  }, [bookingId]);

  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto mb-4 flex justify-end print:hidden">
        <button
          onClick={() => window.print()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
        >
          Print / Save as PDF
        </button>
      </div>
      <InvoiceView invoice={data.invoice} booking={data.booking} />
    </div>
  );
}
