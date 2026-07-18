import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/calendar?vendorId=xxx
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const bookings = await prisma.booking.findMany({
    where: {
      vendorId,
      status: { in: ["CONFIRMED", "IN_PROGRESS"] },
      lead: { scheduledDate: { not: null } },
    },
    include: { lead: { include: { category: true, location: true } } },
    orderBy: { lead: { scheduledDate: "asc" } },
  });

  const grouped: Record<string, typeof bookings> = {};
  for (const b of bookings) {
    const day = b.lead.scheduledDate!.toISOString().slice(0, 10);
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(b);
  }

  return NextResponse.json(
    Object.entries(grouped).map(([date, jobs]) => ({
      date,
      jobs: jobs.map((b) => ({
        bookingId: b.id,
        category: b.lead.category.name,
        location: b.lead.location.name,
        pickupAddress: b.lead.pickupAddress,
        status: b.status,
      })),
    }))
  );
}
