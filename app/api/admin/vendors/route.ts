import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/vendors?kycStatus=PENDING
export async function GET(req: NextRequest) {
  const kycStatus = req.nextUrl.searchParams.get("kycStatus");

  const vendors = await prisma.vendor.findMany({
    where: kycStatus ? { kycStatus: kycStatus as any } : undefined,
    include: {
      user: true,
      documents: true,
      categories: { include: { category: true } },
      serviceAreas: { include: { location: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(vendors);
}
