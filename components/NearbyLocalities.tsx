import Link from "next/link";
import { prisma } from "@/lib/prisma";

/**
 * Renders "nearby localities we serve" links under the same category -
 * important for internal linking / SEO crawl depth across the hundreds
 * of locality pages generated per category.
 */
export default async function NearbyLocalities({
  currentLocationId,
  categorySlug,
}: {
  currentLocationId: string;
  categorySlug: string;
}) {
  const currentLocation = await prisma.location.findUnique({
    where: { id: currentLocationId },
  });
  if (!currentLocation) return null;

  const cityId =
    currentLocation.type === "CITY" ? currentLocation.id : currentLocation.parentCityId;
  if (!cityId) return null;

  const siblings = await prisma.location.findMany({
    where: {
      parentCityId: cityId,
      status: "ACTIVE",
      id: { not: currentLocationId },
    },
    take: 12,
  });

  if (siblings.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold mb-4">Nearby Localities We Serve</h2>
      <div className="flex flex-wrap gap-2">
        {siblings.map((loc) => (
          <Link
            key={loc.id}
            href={`/${categorySlug}/${loc.slug}`}
            className="text-sm px-3 py-1 border rounded-full hover:bg-gray-50"
          >
            {loc.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
