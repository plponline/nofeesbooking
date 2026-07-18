import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/reviews - all reviews across the platform, for moderation
export async function GET(req: NextRequest) {
  const filter = req.nextUrl.searchParams.get("filter"); // "flagged" for low-rating reviews

  const reviews = await prisma.review.findMany({
    where: filter === "flagged" ? { rating: { lte: 2 } } : undefined,
    include: {
      vendor: { select: { businessName: true } },
      booking: { select: { lead: { select: { customerName: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(reviews);
}
