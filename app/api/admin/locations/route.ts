import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/locations - tree view (cities with nested localities)
export async function GET() {
  const cities = await prisma.location.findMany({
    where: { type: "CITY" },
    include: { localities: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(cities);
}

// POST /api/admin/locations - create a single city or locality
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, type, state, parentCityId, lat, lng } = body;

  if (!name || !type) {
    return NextResponse.json({ error: "name and type are required" }, { status: 400 });
  }
  if (type === "LOCALITY" && !parentCityId) {
    return NextResponse.json({ error: "parentCityId is required for a LOCALITY" }, { status: 400 });
  }

  const slug = body.slug ? slugify(body.slug) : slugify(name);

  const existing = await prisma.location.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json({ error: `Location with slug "${slug}" already exists` }, { status: 409 });
  }

  const location = await prisma.location.create({
    data: { name, slug, type, state, parentCityId, lat, lng },
  });

  return NextResponse.json(location, { status: 201 });
}
