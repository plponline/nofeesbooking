import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/categories/[id] - update category default data
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();

  const category = await prisma.category.update({
    where: { id: params.id },
    data: {
      name: body.name,
      templateData: body.templateData,
      icon: body.icon,
      bannerImage: body.bannerImage,
      status: body.status,
      sortOrder: body.sortOrder,
      metaTitle: body.metaTitle,
      metaDesc: body.metaDesc,
    },
  });

  // Category-level edits cascade to every LocationPage under it (default data changed)
  const pages = await prisma.locationPage.findMany({
    where: { categoryId: params.id },
    select: { urlPath: true },
  });

  if (pages.length > 0) {
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": process.env.REVALIDATE_SECRET || "",
      },
      body: JSON.stringify({ urlPaths: pages.map((p) => p.urlPath) }),
    }).catch(() => null); // don't fail the request if revalidation ping fails
  }

  return NextResponse.json(category);
}

// DELETE /api/admin/categories/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.locationPage.deleteMany({ where: { categoryId: params.id } });
  await prisma.category.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
