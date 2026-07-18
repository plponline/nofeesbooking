import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/reports?from=2026-06-01&to=2026-07-06
export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");

  const dateFilter = {
    ...(from ? { gte: new Date(from) } : {}),
    ...(to ? { lte: new Date(to + "T23:59:59") } : {}),
  };

  const [leadsCount, bookingsCount, completedCount, revenueAgg, byCategoryRaw, byCityRaw] =
    await Promise.all([
      prisma.lead.count({ where: { createdAt: dateFilter } }),
      prisma.booking.count({ where: { createdAt: dateFilter } }),
      prisma.booking.count({ where: { status: "COMPLETED", completedAt: dateFilter } }),
      prisma.payment.aggregate({
        where: { status: "SUCCESS", createdAt: dateFilter },
        _sum: { amount: true },
      }),
      prisma.lead.groupBy({
        by: ["categoryId"],
        where: { createdAt: dateFilter },
        _count: true,
      }),
      prisma.lead.groupBy({
        by: ["locationId"],
        where: { createdAt: dateFilter },
        _count: true,
      }),
    ]);

  const categories = await prisma.category.findMany({
    where: { id: { in: byCategoryRaw.map((c) => c.categoryId) } },
  });
  const locations = await prisma.location.findMany({
    where: { id: { in: byCityRaw.map((c) => c.locationId) } },
  });

  return NextResponse.json({
    leadsCount,
    bookingsCount,
    completedCount,
    revenue: revenueAgg._sum.amount ?? 0,
    byCategory: byCategoryRaw.map((c) => ({
      name: categories.find((cat) => cat.id === c.categoryId)?.name ?? "Unknown",
      count: c._count,
    })),
    byLocation: byCityRaw.map((c) => ({
      name: locations.find((loc) => loc.id === c.locationId)?.name ?? "Unknown",
      count: c._count,
    })),
  });
}
