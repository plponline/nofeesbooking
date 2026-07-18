import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/pricing-rules/[id]
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const rule = await prisma.pricingRule.update({
    where: { id: params.id },
    data: {
      label: body.label,
      baseFare: body.baseFare,
      perKmRate: body.perKmRate,
      perKgRate: body.perKgRate,
      minCharge: body.minCharge,
      includedKm: body.includedKm,
      status: body.status,
    },
  });
  return NextResponse.json(rule);
}

// DELETE /api/admin/pricing-rules/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.pricingRule.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
