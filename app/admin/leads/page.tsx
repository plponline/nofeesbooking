"use client";

import { useEffect, useState } from "react";

interface LeadRow {
  id: string;
  customerName: string;
  customerPhone: string;
  status: string;
  createdAt: string;
  category: { name: string };
  location: { name: string };
  assignedVendor: { businessName: string } | null;
  offers: { id: string; status: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-gray-100 text-gray-600",
  BROADCASTING: "bg-yellow-100 text-yellow-700",
  ASSIGNED: "bg-green-100 text-green-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  CANCELLED: "bg-red-100 text-red-700",
  EXPIRED: "bg-red-100 text-red-700",
};

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/admin/leads");
    const data = await res.json();
    setLeads(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000); // refresh every 10s - live dispatch monitoring
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Live Leads &amp; Dispatch Monitor</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full border-collapse bg-white rounded-lg overflow-hidden">
          <thead className="bg-gray-50 text-left text-sm">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Category / Location</th>
              <th className="p-3">Status</th>
              <th className="p-3">Offers Sent</th>
              <th className="p-3">Assigned Vendor</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-t text-sm">
                <td className="p-3">
                  {l.customerName}
                  <div className="text-xs text-gray-400">{l.customerPhone}</div>
                </td>
                <td className="p-3">
                  {l.category.name} · {l.location.name}
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[l.status]}`}>
                    {l.status}
                  </span>
                </td>
                <td className="p-3">{l.offers.length}</td>
                <td className="p-3">{l.assignedVendor?.businessName || "—"}</td>
                <td className="p-3 text-gray-500">
                  {new Date(l.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
