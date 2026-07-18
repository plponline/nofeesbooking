import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/leads - powers the live dispatch monitor dashboard
export async function GET() {
  const leads = await prisma.lead.findMany({
    include: {
      category: true,
      location: true,
      assignedVendor: { select: { businessName: true } },
      offers: { select: { id: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(leads);
}
