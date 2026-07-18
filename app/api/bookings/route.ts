import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/bookings?vendorId=xxx&status=CONFIRMED
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  const status = req.nextUrl.searchParams.get("status");

  const bookings = await prisma.booking.findMany({
    where: {
      ...(vendorId ? { vendorId } : {}),
      ...(status ? { status: status as any } : {}),
    },
    include: {
      lead: { include: { category: true, location: true } },
      vendor: { select: { businessName: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bookings);
}
