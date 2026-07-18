import { prisma } from "@/lib/prisma";
import { mergeTemplateData } from "@/types/template";

export async function getLocationPageData(categorySlug: string, locationSlug: string) {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
    include: { template: true },
  });
  if (!category || category.status !== "ACTIVE") return null;

  const location = await prisma.location.findUnique({
    where: { slug: locationSlug },
    include: { parentCity: true },
  });
  if (!location || location.status !== "ACTIVE") return null;

  const page = await prisma.locationPage.findUnique({
    where: { categoryId_locationId: { categoryId: category.id, locationId: location.id } },
  });
  if (!page || !page.isPublished) return null;

  const finalPageData = mergeTemplateData(
    category.templateData as Record<string, unknown>,
    page.templateDataOverride as Record<string, unknown> | null
  );

  return {
    category,
    location,
    page,
    finalPageData,
    fieldsSchema: (category.template.fieldsSchema as any[]) ?? [],
  };
}

export async function getAllPublishedLocationPageParams() {
  const pages = await prisma.locationPage.findMany({
    where: { isPublished: true },
    include: { category: true, location: true },
  });
  return pages.map((p) => ({
    category: p.category.slug,
    location: p.location.slug,
  }));
}
