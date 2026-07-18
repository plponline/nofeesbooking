"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import DashboardStatCard from "@/components/vendor/DashboardStatCard";

function VendorDashboardOverviewPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (!vendorId) return;
    fetch(`/api/vendor/dashboard-stats?vendorId=${vendorId}`)
      .then((r) => r.json())
      .then(setStats);
  }, [vendorId]);

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;
  if (!stats) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-1">Welcome, {stats.businessName}</h1>
      <p className="text-sm text-gray-500 mb-6">
        KYC Status:{" "}
        <span className={stats.kycStatus === "APPROVED" ? "text-green-600" : "text-yellow-600"}>
          {stats.kycStatus}
        </span>
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <DashboardStatCard label="New Offers" value={stats.pendingOffers} accent="yellow" />
        <DashboardStatCard label="Active Bookings" value={stats.activeBookings} />
        <DashboardStatCard label="Completed This Month" value={stats.completedThisMonth} accent="green" />
        <DashboardStatCard label="Wallet Balance" value={`₹${stats.walletBalance.toLocaleString()}`} />
        <DashboardStatCard label="Total Completed Jobs" value={stats.totalCompletedJobs} />
        <DashboardStatCard label="Rating" value={`⭐ ${stats.rating.toFixed(1)}`} />
      </div>
    </div>
  );
}


export default function VendorDashboardOverviewPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorDashboardOverviewPage />
    </Suspense>
  );
}
