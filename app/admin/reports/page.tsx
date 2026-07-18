"use client";

import { useState } from "react";

export default function AdminReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleRun() {
    setLoading(true);
    const res = await fetch(`/api/admin/reports?from=${from}&to=${to}`);
    setReport(await res.json());
    setLoading(false);
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Reports</h1>

      <div className="flex gap-3 items-end mb-6">
        <div>
          <label className="text-xs text-gray-500 block mb-1">From</label>
          <input
            type="date"
            className="border rounded-md px-3 py-2 text-sm"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">To</label>
          <input
            type="date"
            className="border rounded-md px-3 py-2 text-sm"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <button
          onClick={handleRun}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {loading ? "Running..." : "Run Report"}
        </button>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="border rounded-lg p-4 bg-white">
              <p className="text-xs text-gray-500">Leads</p>
              <p className="text-xl font-bold">{report.leadsCount}</p>
            </div>
            <div className="border rounded-lg p-4 bg-white">
              <p className="text-xs text-gray-500">Bookings</p>
              <p className="text-xl font-bold">{report.bookingsCount}</p>
            </div>
            <div className="border rounded-lg p-4 bg-white">
              <p className="text-xs text-gray-500">Completed</p>
              <p className="text-xl font-bold text-green-600">{report.completedCount}</p>
            </div>
            <div className="border rounded-lg p-4 bg-white">
              <p className="text-xs text-gray-500">Revenue</p>
              <p className="text-xl font-bold text-green-600">₹{report.revenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h2 className="font-semibold mb-2">Leads by Category</h2>
              <div className="space-y-1">
                {report.byCategory.map((c: any) => (
                  <div key={c.name} className="flex justify-between text-sm border-b py-1">
                    <span>{c.name}</span>
                    <span>{c.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-semibold mb-2">Leads by Location</h2>
              <div className="space-y-1">
                {report.byLocation.map((l: any) => (
                  <div key={l.name} className="flex justify-between text-sm border-b py-1">
                    <span>{l.name}</span>
                    <span>{l.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
