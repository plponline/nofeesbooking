import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { REQUIRED_DOCUMENT_TYPES } from "@/types/vendor";
import { sendNotification } from "@/lib/notifications";

// POST /api/admin/vendors/[id]/approve
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: params.id },
    include: { documents: true },
  });

  if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

  const uploadedTypes = new Set(vendor.documents.map((d) => d.type));
  const missing = REQUIRED_DOCUMENT_TYPES.filter((t) => !uploadedTypes.has(t));

  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Cannot approve - missing required documents: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  const updated = await prisma.vendor.update({
    where: { id: params.id },
    data: { kycStatus: "APPROVED", isActive: true, kycRejectReason: null },
  });

  // TODO (Module 10): send SMS/WhatsApp/push notification to vendor - "Your KYC is approved"
  await sendNotification({ phone: updated.phone, templateKey: "kyc_approved", channel: "SMS" });

  return NextResponse.json(updated);
}
