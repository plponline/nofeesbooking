import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/pricing-rules?categoryId=xxx
export async function GET(req: NextRequest) {
  const categoryId = req.nextUrl.searchParams.get("categoryId");
  const rules = await prisma.pricingRule.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rules);
}

// POST /api/admin/pricing-rules
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { categoryId, vehicleType, label, baseFare, perKmRate, perKgRate, minCharge, includedKm } = body;

  if (!categoryId || !vehicleType || !label || baseFare == null || perKmRate == null || minCharge == null) {
    return NextResponse.json(
      { error: "categoryId, vehicleType, label, baseFare, perKmRate and minCharge are required" },
      { status: 400 }
    );
  }

  const rule = await prisma.pricingRule.create({
    data: {
      categoryId,
      vehicleType,
      label,
      baseFare,
      perKmRate,
      perKgRate,
      minCharge,
      includedKm: includedKm ?? 0,
    },
  });

  return NextResponse.json(rule, { status: 201 });
}
