import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendNotification } from "@/lib/notifications";

// POST /api/admin/vendors/[id]/reject
// Body: { reason: string, resubmitAllowed?: boolean }
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { reason, resubmitAllowed } = body;

  if (!reason) {
    return NextResponse.json({ error: "reason is required" }, { status: 400 });
  }

  const updated = await prisma.vendor.update({
    where: { id: params.id },
    data: {
      kycStatus: resubmitAllowed ? "RESUBMIT_REQUIRED" : "REJECTED",
      isActive: false,
      kycRejectReason: reason,
    },
  });

  // TODO (Module 10): notify vendor via SMS/WhatsApp with the rejection reason
  await sendNotification({
    phone: updated.phone,
    templateKey: "kyc_rejected",
    channel: "SMS",
    variables: { reason },
  });

  return NextResponse.json(updated);
}
