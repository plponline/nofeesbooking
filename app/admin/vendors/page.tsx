"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface VendorRow {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  kycStatus: string;
  createdAt: string;
}

const STATUS_TABS = ["PENDING", "APPROVED", "REJECTED", "RESUBMIT_REQUIRED", "ALL"];

export default function VendorsListPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [tab, setTab] = useState("PENDING");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = tab === "ALL" ? "" : `?kycStatus=${tab}`;
    fetch(`/api/admin/vendors${query}`)
      .then((r) => r.json())
      .then((data) => {
        setVendors(data);
        setLoading(false);
      });
  }, [tab]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Vendor KYC Queue</h1>

      <div className="flex gap-2 mb-6">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              tab === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : vendors.length === 0 ? (
        <p className="text-gray-500 text-sm">No vendors in this status.</p>
      ) : (
        <table className="w-full border-collapse bg-white rounded-lg overflow-hidden">
          <thead className="bg-gray-50 text-left text-sm">
            <tr>
              <th className="p-3">Business Name</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
              <th className="p-3">Registered</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="border-t text-sm">
                <td className="p-3">{v.businessName}</td>
                <td className="p-3">{v.ownerName}</td>
                <td className="p-3">{v.phone}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">
                    {v.kycStatus}
                  </span>
                </td>
                <td className="p-3 text-gray-500">
                  {new Date(v.createdAt).toLocaleDateString()}
                </td>
                <td className="p-3">
                  <Link href={`/admin/vendors/${v.id}`} className="text-blue-600">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
