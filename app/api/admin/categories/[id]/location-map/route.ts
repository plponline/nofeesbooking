import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/admin/categories/[id]/location-map
 * Body: { locationIds: string[] }
 * Auto-generates (upserts) one LocationPage per selected location under
 * this category, then triggers ISR revalidation for each new/changed URL.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const locationIds: string[] = body.locationIds || [];

  if (locationIds.length === 0) {
    return NextResponse.json({ error: "locationIds is required" }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: params.id } });
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const locations = await prisma.location.findMany({ where: { id: { in: locationIds } } });

  const generatedPaths: string[] = [];

  for (const location of locations) {
    const urlPath = `/${category.slug}/${location.slug}`;

    await prisma.locationPage.upsert({
      where: { categoryId_locationId: { categoryId: category.id, locationId: location.id } },
      create: {
        categoryId: category.id,
        locationId: location.id,
        urlPath,
        metaTitle: `${category.name} in ${location.name} | No Fees Booking`,
        metaDesc: `Book verified ${category.name} services in ${location.name}. Transparent pricing, no hidden fees, instant quotes on No Fees Booking.`,
        isPublished: true,
      },
      update: { urlPath },
    });

    generatedPaths.push(urlPath);
  }

  // Trigger ISR revalidation for every newly generated/updated page
  await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-revalidate-secret": process.env.REVALIDATE_SECRET || "",
    },
    body: JSON.stringify({ urlPaths: generatedPaths }),
  }).catch(() => null);

  // TODO (optional): ping Google Indexing API / IndexNow with generatedPaths

  return NextResponse.json({ generatedCount: generatedPaths.length, generatedPaths });
}
