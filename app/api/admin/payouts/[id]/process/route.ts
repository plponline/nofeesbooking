import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";

// POST /api/admin/payouts/[id]/process
// Body: { utrNumber: string } - admin has manually transferred via bank/UPI and logs the reference
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { utrNumber } = body;

  if (!utrNumber) return NextResponse.json({ error: "utrNumber is required" }, { status: 400 });

  const payout = await prisma.payout.update({
    where: { id: params.id },
    data: { status: "PROCESSED", utrNumber, processedAt: new Date() },
  });

  // TODO (Module 10): notify vendor via SMS/WhatsApp - "Your payout of ₹X has been processed"
  const vendor = await prisma.vendor.findUnique({ where: { id: payout.vendorId } });
  if (vendor) {
    await sendNotification({
      phone: vendor.phone,
      templateKey: "payout_processed",
      channel: "SMS",
      variables: { amount: payout.amount },
    });
  }

  return NextResponse.json(payout);
}
