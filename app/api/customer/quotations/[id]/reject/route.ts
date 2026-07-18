import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/customer/quotations/[id]/reject
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const quotation = await prisma.quotation.findUnique({ where: { id: params.id } });
  if (!quotation) return NextResponse.json({ error: "Quotation not found" }, { status: 404 });

  const updated = await prisma.quotation.update({
    where: { id: params.id },
    data: { status: "REJECTED" },
  });

  // TODO (Module 10): notify vendor - "Customer rejected your quotation" so they can revise

  return NextResponse.json(updated);
}
