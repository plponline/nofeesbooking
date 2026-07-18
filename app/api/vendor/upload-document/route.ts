import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedUploadUrl, buildVendorDocumentKey } from "@/lib/s3";
import type { VendorDocumentUploadInput } from "@/types/vendor";

// POST /api/vendor/upload-document
// Step 1: client calls this to get a presigned S3/R2 URL.
// Step 2: client PUTs the file directly to that URL.
// Step 3: client calls PATCH (below) once the upload finishes, to save the record.
export async function POST(req: NextRequest) {
  const body: VendorDocumentUploadInput = await req.json();
  const { vendorId, type, filename, contentType } = body;

  if (!vendorId || !type || !filename || !contentType) {
    return NextResponse.json(
      { error: "vendorId, type, filename and contentType are required" },
      { status: 400 }
    );
  }

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) {
    return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  }

  const key = buildVendorDocumentKey(vendorId, type, filename);
  const { uploadUrl, publicUrl } = await getPresignedUploadUrl(key, contentType);

  return NextResponse.json({ uploadUrl, publicUrl });
}

// PATCH /api/vendor/upload-document
// Confirms the upload succeeded and records the document against the vendor.
// If this was the vendor's first submission of a required doc, KYC stays PENDING
// for admin review (see Module 2.x admin approve/reject routes).
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { vendorId, type, publicUrl } = body;

  if (!vendorId || !type || !publicUrl) {
    return NextResponse.json(
      { error: "vendorId, type and publicUrl are required" },
      { status: 400 }
    );
  }

  const document = await prisma.vendorDocument.create({
    data: { vendorId, type, fileUrl: publicUrl },
  });

  return NextResponse.json(document, { status: 201 });
}
