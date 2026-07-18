import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/bookings/[id]/tracking - initial position + booking status for the tracking page
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      vendor: { select: { id: true, businessName: true, phone: true, liveLocation: true } },
      lead: { select: { pickupAddress: true, dropAddress: true, pickupLat: true, pickupLng: true } },
    },
  });

  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  return NextResponse.json({
    bookingId: booking.id,
    status: booking.status,
    vendor: {
      id: booking.vendor.id,
      name: booking.vendor.businessName,
      phone: booking.vendor.phone,
    },
    currentLocation: booking.vendor.liveLocation
      ? { lat: booking.vendor.liveLocation.lat, lng: booking.vendor.liveLocation.lng }
      : null,
    pickup: { address: booking.lead.pickupAddress, lat: booking.lead.pickupLat, lng: booking.lead.pickupLng },
    drop: { address: booking.lead.dropAddress },
  });
}
