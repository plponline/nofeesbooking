import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/analytics - powers the admin dashboard home overview cards
export async function GET() {
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [
    totalVendors,
    pendingKyc,
    totalCategories,
    totalLocationPages,
    leadsThisMonth,
    bookingsThisMonth,
    completedBookings,
    revenueAgg,
    pendingPayouts,
  ] = await Promise.all([
    prisma.vendor.count({ where: { kycStatus: "APPROVED" } }),
    prisma.vendor.count({ where: { kycStatus: "PENDING" } }),
    prisma.category.count({ where: { status: "ACTIVE" } }),
    prisma.locationPage.count({ where: { isPublished: true } }),
    prisma.lead.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.booking.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.booking.count({ where: { status: "COMPLETED" } }),
    prisma.payment.aggregate({
      where: { status: "SUCCESS", createdAt: { gte: startOfMonth } },
      _sum: { amount: true },
    }),
    prisma.payout.aggregate({
      where: { status: "PENDING" },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  return NextResponse.json({
    totalVendors,
    pendingKyc,
    totalCategories,
    totalLocationPages,
    leadsThisMonth,
    bookingsThisMonth,
    completedBookings,
    revenueThisMonth: revenueAgg._sum.amount ?? 0,
    pendingPayoutAmount: pendingPayouts._sum.amount ?? 0,
    pendingPayoutCount: pendingPayouts._count,
  });
}
