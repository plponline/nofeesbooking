import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/earnings?vendorId=xxx&days=30
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  const days = Number(req.nextUrl.searchParams.get("days") || 30);

  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const since = new Date();
  since.setDate(since.getDate() - days);

  const transactions = await prisma.walletTransaction.findMany({
    where: { vendorId, type: "CREDIT", createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  // Group by calendar day for a simple bar-chart friendly shape
  const byDay: Record<string, number> = {};
  for (const t of transactions) {
    const day = t.createdAt.toISOString().slice(0, 10);
    byDay[day] = (byDay[day] || 0) + t.amount;
  }

  const totalEarnings = transactions.reduce((sum, t) => sum + t.amount, 0);
  const completedJobsInRange = await prisma.booking.count({
    where: { vendorId, status: "COMPLETED", completedAt: { gte: since } },
  });

  return NextResponse.json({
    totalEarnings,
    completedJobsInRange,
    dailyBreakdown: Object.entries(byDay).map(([date, amount]) => ({ date, amount })),
  });
}
