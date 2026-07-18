"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_SECTIONS = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard" }],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/categories", label: "Categories" },
      { href: "/admin/locations", label: "Locations" },
      { href: "/admin/pricing-rules", label: "Pricing Rules" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/admin/vendors", label: "Vendor KYC" },
      { href: "/admin/leads", label: "Live Leads" },
      { href: "/admin/payouts", label: "Payouts" },
    ],
  },
  {
    title: "Platform",
    items: [
      { href: "/admin/reports", label: "Reports" },
      { href: "/admin/commission-settings", label: "Commission Settings" },
      { href: "/admin/reviews", label: "Reviews Moderation" },
      { href: "/admin/admins", label: "Admin Users" },
      { href: "/admin/settings", label: "Settings" },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r bg-white p-4 hidden sm:block min-h-screen">
      <h2 className="font-bold text-lg mb-6">No Fees Booking Admin</h2>
      <nav className="space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="text-xs uppercase text-gray-400 font-semibold mb-2 px-3">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-sm ${
                    pathname === item.href
                      ? "bg-blue-50 text-blue-600 font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
