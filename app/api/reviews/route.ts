import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// POST /api/reviews
// Body: { bookingId, rating (1-5), comment? }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { bookingId, rating, comment } = body;

  if (!bookingId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "bookingId and a rating between 1-5 are required" }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (booking.status !== "COMPLETED") {
    return NextResponse.json({ error: "You can only review a completed booking" }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: { bookingId, vendorId: booking.vendorId, rating, comment },
  });

  // Recalculate the vendor's average rating across all published reviews
  const agg = await prisma.review.aggregate({
    where: { vendorId: booking.vendorId, isPublished: true },
    _avg: { rating: true },
  });

  await prisma.vendor.update({
    where: { id: booking.vendorId },
    data: { rating: agg._avg.rating ?? rating },
  });

  return NextResponse.json(review, { status: 201 });
}

// GET /api/reviews?vendorId=xxx - public reviews for a vendor
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const reviews = await prisma.review.findMany({
    where: { vendorId, isPublished: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(reviews);
}
