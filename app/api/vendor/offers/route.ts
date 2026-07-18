import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/offers?vendorId=xxx - vendor app polls this for new job offers
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) {
    return NextResponse.json({ error: "vendorId is required" }, { status: 400 });
  }

  const offers = await prisma.leadOffer.findMany({
    where: { vendorId, status: "PENDING", expiresAt: { gt: new Date() } },
    include: {
      lead: { include: { category: true, location: true } },
    },
    orderBy: { offeredAt: "desc" },
  });

  return NextResponse.json(offers);
}
