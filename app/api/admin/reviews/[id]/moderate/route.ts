import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/admin/reviews/[id]/moderate
// Body: { isPublished: boolean } - hides spam/abusive reviews without deleting them
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { isPublished } = body;

  const review = await prisma.review.update({
    where: { id: params.id },
    data: { isPublished },
  });

  // Recalculate the vendor's average rating since a review's visibility changed
  const agg = await prisma.review.aggregate({
    where: { vendorId: review.vendorId, isPublished: true },
    _avg: { rating: true },
  });

  await prisma.vendor.update({
    where: { id: review.vendorId },
    data: { rating: agg._avg.rating ?? 0 },
  });

  return NextResponse.json(review);
}
