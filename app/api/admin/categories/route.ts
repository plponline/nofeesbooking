import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

// Always render this route dynamically - it reads live/admin data
// and must never be statically prerendered at build time.
export const dynamic = "force-dynamic";


// GET /api/admin/categories - list all categories with their template
export async function GET() {
  const categories = await prisma.category.findMany({
    include: { template: true, _count: { select: { pages: true } } },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(categories);
}

// POST /api/admin/categories - create a new category from a template
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, templateId, templateData, icon, bannerImage, metaTitle, metaDesc } = body;

  if (!name || !templateId) {
    return NextResponse.json({ error: "name and templateId are required" }, { status: 400 });
  }

  const slug = body.slug ? slugify(body.slug) : slugify(name);

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json({ error: `Category with slug "${slug}" already exists` }, { status: 409 });
  }

  const category = await prisma.category.create({
    data: {
      name,
      slug,
      templateId,
      templateData: templateData ?? {},
      icon,
      bannerImage,
      metaTitle,
      metaDesc,
    },
  });

  return NextResponse.json(category, { status: 201 });
}
