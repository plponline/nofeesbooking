import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/dashboard-stats?vendorId=xxx
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const [vendor, pendingOffers, activeBookings, completedThisMonth] = await Promise.all([
    prisma.vendor.findUnique({
      where: { id: vendorId },
      select: { businessName: true, rating: true, walletBalance: true, totalCompletedJobs: true, kycStatus: true },
    }),
    prisma.leadOffer.count({
      where: { vendorId, status: "PENDING", expiresAt: { gt: new Date() } },
    }),
    prisma.booking.count({
      where: { vendorId, status: { in: ["CONFIRMED", "IN_PROGRESS"] } },
    }),
    prisma.booking.count({
      where: {
        vendorId,
        status: "COMPLETED",
        completedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
  ]);

  if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

  return NextResponse.json({
    businessName: vendor.businessName,
    rating: vendor.rating,
    walletBalance: vendor.walletBalance,
    totalCompletedJobs: vendor.totalCompletedJobs,
    kycStatus: vendor.kycStatus,
    pendingOffers,
    activeBookings,
    completedThisMonth,
  });
}
