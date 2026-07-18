import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitVendorLocation } from "@/lib/socket";

// POST /api/vendor/location
// Body: { vendorId, lat, lng, heading? }
// Called every 5-10 seconds by the Flutter Vendor App while a booking is IN_PROGRESS.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { vendorId, lat, lng, heading } = body;

  if (!vendorId || lat == null || lng == null) {
    return NextResponse.json({ error: "vendorId, lat and lng are required" }, { status: 400 });
  }

  await prisma.vendorLiveLocation.upsert({
    where: { vendorId },
    create: { vendorId, lat, lng, heading },
    update: { lat, lng, heading },
  });

  // Push live update to any customer currently watching a booking for this vendor
  const activeBooking = await prisma.booking.findFirst({
    where: { vendorId, status: "IN_PROGRESS" },
    select: { id: true },
  });

  if (activeBooking) {
    emitVendorLocation(activeBooking.id, { lat, lng, heading });
  }

  return NextResponse.json({ updated: true });
}
