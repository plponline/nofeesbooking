import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/templates - list all reusable category templates
export async function GET() {
  const templates = await prisma.categoryTemplate.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(templates);
}

// POST /api/admin/templates - create a new template (Template Builder save action)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, fieldsSchema, sectionsSchema } = body;

  if (!name || !fieldsSchema) {
    return NextResponse.json({ error: "name and fieldsSchema are required" }, { status: 400 });
  }

  const slug = slugify(name);
  const template = await prisma.categoryTemplate.create({
    data: { name, slug, fieldsSchema, sectionsSchema: sectionsSchema ?? [] },
  });

  return NextResponse.json(template, { status: 201 });
}
