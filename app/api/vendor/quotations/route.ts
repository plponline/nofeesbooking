import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/quotations?vendorId=xxx - vendor's sent quotations
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const quotations = await prisma.quotation.findMany({
    where: { vendorId },
    include: { lead: { include: { category: true, location: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(quotations);
}

// POST /api/vendor/quotations - vendor drafts + sends a formal quotation for an assigned lead
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { leadId, vendorId, amount, breakdown, vehicleType, notes, validForHours } = body;

  if (!leadId || !vendorId || amount == null) {
    return NextResponse.json({ error: "leadId, vendorId and amount are required" }, { status: 400 });
  }

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead || lead.assignedVendorId !== vendorId) {
    return NextResponse.json(
      { error: "This lead is not assigned to this vendor" },
      { status: 403 }
    );
  }

  const validUntil = new Date(Date.now() + (validForHours ?? 24) * 60 * 60 * 1000);

  const quotation = await prisma.quotation.create({
    data: {
      leadId,
      vendorId,
      amount,
      breakdown: breakdown ?? {},
      vehicleType,
      notes,
      status: "SENT",
      validUntil,
    },
  });

  // TODO (Module 10): notify customer via SMS/WhatsApp - "Your quotation is ready"
  await sendNotification({
    phone: lead.customerPhone,
    templateKey: "quotation_sent",
    channel: "SMS",
  });

  return NextResponse.json(quotation, { status: 201 });
}
