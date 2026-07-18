"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/vendor/dashboard", label: "Overview" },
  { href: "/vendor/dashboard/offers", label: "New Offers" },
  { href: "/vendor/dashboard/bookings", label: "My Bookings" },
  { href: "/vendor/dashboard/calendar", label: "Calendar" },
  { href: "/vendor/dashboard/earnings", label: "Earnings" },
  { href: "/vendor/dashboard/wallet", label: "Wallet" },
  { href: "/vendor/dashboard/reviews", label: "Reviews" },
  { href: "/vendor/dashboard/profile", label: "Profile" },
];

function VendorDashboardNav() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const vendorId = searchParams.get("vendorId") || "";

  return (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={`${item.href}?vendorId=${vendorId}`}
          className={`block px-3 py-2 rounded-md text-sm ${
            pathname === item.href ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export default function VendorDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r bg-white p-4 hidden sm:block">
        <h2 className="font-bold text-lg mb-6">Vendor Panel</h2>
        <Suspense fallback={null}>
          <VendorDashboardNav />
        </Suspense>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  );
}
