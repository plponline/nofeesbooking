"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminDashboardHome() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) return <div className="p-6">Loading...</div>;

  const cards = [
    { label: "Active Vendors", value: stats.totalVendors, accent: "text-gray-900" },
    { label: "Pending KYC", value: stats.pendingKyc, accent: "text-yellow-600", href: "/admin/vendors" },
    { label: "Live Location Pages", value: stats.totalLocationPages, accent: "text-gray-900" },
    { label: "Leads This Month", value: stats.leadsThisMonth, accent: "text-gray-900", href: "/admin/leads" },
    { label: "Bookings This Month", value: stats.bookingsThisMonth, accent: "text-gray-900" },
    { label: "Completed Bookings (All Time)", value: stats.completedBookings, accent: "text-green-600" },
    { label: "Revenue This Month", value: `₹${stats.revenueThisMonth.toLocaleString()}`, accent: "text-green-600" },
    {
      label: "Pending Payouts",
      value: `₹${stats.pendingPayoutAmount.toLocaleString()} (${stats.pendingPayoutCount})`,
      accent: "text-red-600",
      href: "/admin/payouts",
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Platform Overview</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => {
          const content = (
            <div className="border rounded-lg p-4 bg-white h-full">
              <p className="text-xs text-gray-500 mb-1">{c.label}</p>
              <p className={`text-2xl font-bold ${c.accent}`}>{c.value}</p>
            </div>
          );
          return c.href ? (
            <Link key={c.label} href={c.href}>
              {content}
            </Link>
          ) : (
            <div key={c.label}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
