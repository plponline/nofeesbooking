"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import DashboardStatCard from "@/components/vendor/DashboardStatCard";

function VendorEarningsPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!vendorId) return;
    fetch(`/api/vendor/earnings?vendorId=${vendorId}&days=30`)
      .then((r) => r.json())
      .then(setData);
  }, [vendorId]);

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  const maxAmount = Math.max(...data.dailyBreakdown.map((d: any) => d.amount), 1);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Earnings (Last 30 Days)</h1>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <DashboardStatCard label="Total Earnings" value={`₹${data.totalEarnings.toLocaleString()}`} accent="green" />
        <DashboardStatCard label="Jobs Completed" value={data.completedJobsInRange} />
      </div>

      <h2 className="font-semibold mb-3">Daily Breakdown</h2>
      <div className="flex items-end gap-1 h-40 border-b border-l pl-2 pb-2">
        {data.dailyBreakdown.map((d: any) => (
          <div key={d.date} className="flex flex-col items-center justify-end h-full" title={`${d.date}: ₹${d.amount}`}>
            <div
              className="w-3 bg-blue-500 rounded-t"
              style={{ height: `${(d.amount / maxAmount) * 100}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}


export default function VendorEarningsPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorEarningsPage />
    </Suspense>
  );
}
