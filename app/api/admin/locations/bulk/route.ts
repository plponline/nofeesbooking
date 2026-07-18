import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseBulkLocationInput } from "@/lib/slugify";

/**
 * POST /api/admin/locations/bulk
 * Body: { parentCityId: string, rawList: string }
 * rawList is a newline-separated paste, e.g.:
 *   BTM Layout, Bangalore
 *   Whitefield, Bangalore
 *   Koramangala, Bangalore
 * Each line becomes a LOCALITY nested under parentCityId.
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { parentCityId, rawList } = body;

  if (!parentCityId || !rawList) {
    return NextResponse.json({ error: "parentCityId and rawList are required" }, { status: 400 });
  }

  const parentCity = await prisma.location.findUnique({ where: { id: parentCityId } });
  if (!parentCity || parentCity.type !== "CITY") {
    return NextResponse.json({ error: "parentCityId must reference an existing CITY" }, { status: 400 });
  }

  const parsed = parseBulkLocationInput(rawList);
  const created: string[] = [];
  const skipped: string[] = [];

  for (const item of parsed) {
    const existing = await prisma.location.findUnique({ where: { slug: item.slug } });
    if (existing) {
      skipped.push(item.name);
      continue;
    }
    await prisma.location.create({
      data: {
        name: item.name,
        slug: item.slug,
        type: "LOCALITY",
        state: item.state || parentCity.state,
        parentCityId,
      },
    });
    created.push(item.name);
  }

  return NextResponse.json({ createdCount: created.length, created, skipped });
}
