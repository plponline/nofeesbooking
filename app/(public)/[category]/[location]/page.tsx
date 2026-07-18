import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { getLocationPageData, getAllPublishedLocationPageParams } from "@/lib/getLocationPageData";
import { buildMetadata, buildBreadcrumbSchema, buildLocalBusinessSchema, buildFaqSchema } from "@/lib/seo";
import TemplateSections from "@/components/TemplateSections";
import CustomCodeBlock from "@/components/CustomCodeBlock";
import MovingCostEstimator from "@/components/MovingCostEstimator";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://nofeesbooking.com";

// Below-the-fold sections are lazy loaded to protect Core Web Vitals
const NearbyLocalities = dynamic(() => import("@/components/NearbyLocalities"));
const GallerySection = dynamic(() => import("@/components/GallerySection"));
const TestimonialsSection = dynamic(() => import("@/components/TestimonialsSection"));

export const revalidate = 3600; // ISR - 1 hour, plus on-demand revalidatePath() on edit

export async function generateStaticParams() {
  try {
    const params = await getAllPublishedLocationPageParams();
    return params;
  } catch (err) {
    // If the database isn't reachable at build time (e.g. platform builds
    // before the DB/env vars are wired up), don't fail the whole build.
    // Pages will simply be generated on-demand at request time instead
    // (this route already has `revalidate` set, so dynamicParams stays
    // true by default).
    console.error("generateStaticParams: could not fetch location pages, falling back to on-demand rendering.", err);
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { category: string; location: string };
}) {
  const data = await getLocationPageData(params.category, params.location);
  if (!data) return {};

  return buildMetadata({
    categoryName: data.category.name,
    locationName: data.location.name,
    parentCityName: data.location.parentCity?.name,
    urlPath: data.page.urlPath,
    metaTitle: data.page.metaTitle,
    metaDesc: data.page.metaDesc,
    siteUrl: SITE_URL,
  });
}

export default async function LocationPage({
  params,
}: {
  params: { category: string; location: string };
}) {
  const data = await getLocationPageData(params.category, params.location);
  if (!data) notFound();

  const { category, location, page, finalPageData, fieldsSchema } = data;

  const seoInput = {
    categoryName: category.name,
    locationName: location.name,
    parentCityName: location.parentCity?.name,
    urlPath: page.urlPath,
    siteUrl: SITE_URL,
  };

  const breadcrumbSchema = buildBreadcrumbSchema(seoInput);
  const localBusinessSchema = buildLocalBusinessSchema(seoInput);
  const faqSchema = buildFaqSchema(finalPageData.faqs as any);

  return (
    <main>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Breadcrumb UI - shows city context even though URL is flat */}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 px-4 py-2">
        Home / {category.name}
        {location.parentCity && location.parentCity.name !== location.name
          ? ` / ${location.parentCity.name}`
          : ""}{" "}
        / {location.name}
      </nav>

      {/* Template-driven content: hero, description, vehicle types, pricing, FAQs etc. */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <TemplateSections fieldsSchema={fieldsSchema} data={finalPageData} />
        <div className="mt-8">
          <MovingCostEstimator categoryId={category.id} />
        </div>
      </div>

      {/* Lazy-loaded below-the-fold sections */}
      <GallerySection images={finalPageData.galleryImages as string[] | undefined} />
      <TestimonialsSection categorySlug={category.slug} />
      <NearbyLocalities currentLocationId={location.id} categorySlug={category.slug} />

      {/* Isolated per-page custom design code - never leaks to other pages */}
      <CustomCodeBlock html={page.customHtml} css={page.customCss} />
    </main>
  );
}
