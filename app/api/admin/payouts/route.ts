import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/payouts?status=PENDING
export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status");

  const payouts = await prisma.payout.findMany({
    where: status ? { status: status as any } : undefined,
    include: { vendor: { select: { businessName: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(payouts);
}
