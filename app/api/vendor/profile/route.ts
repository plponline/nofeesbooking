import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/vendor/profile?vendorId=xxx
export async function GET(req: NextRequest) {
  const vendorId = req.nextUrl.searchParams.get("vendorId");
  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    include: {
      categories: { include: { category: true } },
      serviceAreas: { include: { location: true } },
    },
  });

  if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  return NextResponse.json(vendor);
}

// PUT /api/vendor/profile - update business info + service categories/areas
export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { vendorId, businessName, ownerName, altPhone, email, categoryIds, locationIds } = body;

  if (!vendorId) return NextResponse.json({ error: "vendorId is required" }, { status: 400 });

  const updated = await prisma.$transaction(async (tx) => {
    const vendor = await tx.vendor.update({
      where: { id: vendorId },
      data: { businessName, ownerName, altPhone, email },
    });

    if (categoryIds) {
      await tx.vendorCategory.deleteMany({ where: { vendorId } });
      await tx.vendorCategory.createMany({
        data: categoryIds.map((categoryId: string) => ({ vendorId, categoryId })),
        skipDuplicates: true,
      });
    }

    if (locationIds) {
      await tx.vendorServiceArea.deleteMany({ where: { vendorId } });
      await tx.vendorServiceArea.createMany({
        data: locationIds.map((locationId: string) => ({ vendorId, locationId })),
        skipDuplicates: true,
      });
    }

    return vendor;
  });

  return NextResponse.json(updated);
}
