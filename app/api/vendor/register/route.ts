import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { VendorRegistrationInput } from "@/types/vendor";

// POST /api/vendor/register
// Called by the Flutter Vendor App or the vendor web onboarding form.
export async function POST(req: NextRequest) {
  const body: VendorRegistrationInput = await req.json();
  const {
    name,
    phone,
    email,
    businessName,
    ownerName,
    altPhone,
    gstNumber,
    panNumber,
    categoryIds,
    locationIds,
  } = body;

  if (!name || !phone || !businessName || !ownerName) {
    return NextResponse.json(
      { error: "name, phone, businessName and ownerName are required" },
      { status: 400 }
    );
  }

  const existingUser = await prisma.user.findUnique({ where: { phone } });
  if (existingUser) {
    return NextResponse.json(
      { error: "An account with this phone number already exists" },
      { status: 409 }
    );
  }

  const user = await prisma.user.create({
    data: { name, phone, email, role: "VENDOR" },
  });

  const vendor = await prisma.vendor.create({
    data: {
      userId: user.id,
      businessName,
      ownerName,
      phone,
      altPhone,
      email,
      gstNumber,
      panNumber,
      kycStatus: "PENDING",
      isActive: false,
      categories: {
        create: (categoryIds || []).map((categoryId) => ({ categoryId })),
      },
      serviceAreas: {
        create: (locationIds || []).map((locationId) => ({ locationId })),
      },
    },
    include: { categories: true, serviceAreas: true },
  });

  return NextResponse.json(
    {
      vendorId: vendor.id,
      kycStatus: vendor.kycStatus,
      message:
        "Registration received. Please upload your KYC documents (Aadhaar, PAN) to complete onboarding.",
    },
    { status: 201 }
  );
}
