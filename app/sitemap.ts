import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://nofeesbooking.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const pages = await prisma.locationPage.findMany({
      where: { isPublished: true },
      select: { urlPath: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 50000, // split into sitemap-0, sitemap-1 etc. if this limit is exceeded
    });

    return pages.map((p) => ({
      url: `${SITE_URL}${p.urlPath}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch (err) {
    // Don't fail the build if the DB isn't reachable yet at build time.
    console.error("sitemap: could not fetch location pages.", err);
    return [];
  }
}
