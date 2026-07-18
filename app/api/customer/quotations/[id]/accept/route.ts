import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";

// POST /api/customer/quotations/[id]/accept
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const quotation = await prisma.quotation.findUnique({ where: { id: params.id } });

  if (!quotation) return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  if (quotation.status !== "SENT") {
    return NextResponse.json({ error: "This quotation is no longer available" }, { status: 409 });
  }
  if (new Date() > quotation.validUntil) {
    await prisma.quotation.update({ where: { id: params.id }, data: { status: "EXPIRED" } });
    return NextResponse.json({ error: "Quotation has expired" }, { status: 409 });
  }

  const [, booking] = await prisma.$transaction([
    prisma.quotation.update({ where: { id: params.id }, data: { status: "ACCEPTED" } }),
    prisma.booking.create({
      data: {
        leadId: quotation.leadId,
        vendorId: quotation.vendorId,
        quotationId: quotation.id,
        finalAmount: quotation.amount,
        status: "CONFIRMED",
      },
    }),
    prisma.lead.update({ where: { id: quotation.leadId }, data: { status: "ASSIGNED" } }),
  ]);

  // TODO (Module 10): notify vendor - "Customer accepted your quotation, booking confirmed"
  const vendor = await prisma.vendor.findUnique({ where: { id: quotation.vendorId } });
  if (vendor) {
    await sendNotification({
      phone: vendor.phone,
      userId: vendor.userId,
      templateKey: "quotation_accepted",
      channel: "PUSH",
    });
  }

  return NextResponse.json(booking, { status: 201 });
}
