"use client";

import { useEffect, useState } from "react";

interface Payout {
  id: string;
  amount: number;
  status: string;
  bankAccountNo: string | null;
  bankIfsc: string | null;
  vendor: { businessName: string; phone: string };
  createdAt: string;
}

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tab, setTab] = useState("PENDING");
  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState<string | null>(null);

  async function load() {
    const res = await fetch(`/api/admin/payouts?status=${tab}`);
    setPayouts(await res.json());
  }

  useEffect(() => {
    load();
  }, [tab]);

  async function handleProcess(id: string) {
    const utrNumber = utrInputs[id];
    if (!utrNumber) return;
    setProcessing(id);
    await fetch(`/api/admin/payouts/${id}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ utrNumber }),
    });
    setProcessing(null);
    load();
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Vendor Payouts</h1>

      <div className="flex gap-2 mb-6">
        {["PENDING", "PROCESSED", "FAILED"].map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              tab === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <table className="w-full border-collapse bg-white rounded-lg overflow-hidden">
        <thead className="bg-gray-50 text-left text-sm">
          <tr>
            <th className="p-3">Vendor</th>
            <th className="p-3">Amount</th>
            <th className="p-3">Bank Details</th>
            <th className="p-3">Requested</th>
            {tab === "PENDING" && <th className="p-3">Process</th>}
          </tr>
        </thead>
        <tbody>
          {payouts.map((p) => (
            <tr key={p.id} className="border-t text-sm">
              <td className="p-3">
                {p.vendor.businessName}
                <div className="text-xs text-gray-400">{p.vendor.phone}</div>
              </td>
              <td className="p-3">₹{p.amount.toLocaleString()}</td>
              <td className="p-3 text-xs">
                {p.bankAccountNo} / {p.bankIfsc}
              </td>
              <td className="p-3 text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
              {tab === "PENDING" && (
                <td className="p-3">
                  <div className="flex gap-2">
                    <input
                      className="border rounded-md px-2 py-1 text-xs w-28"
                      placeholder="UTR number"
                      value={utrInputs[p.id] || ""}
                      onChange={(e) => setUtrInputs({ ...utrInputs, [p.id]: e.target.value })}
                    />
                    <button
                      onClick={() => handleProcess(p.id)}
                      disabled={!utrInputs[p.id] || processing === p.id}
                      className="bg-green-600 text-white px-3 py-1 rounded-md text-xs disabled:opacity-50"
                    >
                      Mark Paid
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
