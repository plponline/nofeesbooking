interface LocationPageSeoInput {
  categoryName: string;
  locationName: string;
  parentCityName?: string | null;
  urlPath: string;
  metaTitle?: string | null;
  metaDesc?: string | null;
  faqs?: { question: string; answer: string }[];
  siteUrl: string;
}

export function buildMetadata(input: LocationPageSeoInput) {
  const title =
    input.metaTitle || `${input.categoryName} in ${input.locationName} | No Fees Booking`;
  const description =
    input.metaDesc ||
    `Book verified ${input.categoryName} services in ${input.locationName}. Transparent pricing, no hidden fees, instant quotes on No Fees Booking.`;
  const canonical = `${input.siteUrl}${input.urlPath}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export function buildBreadcrumbSchema(input: LocationPageSeoInput) {
  const items = [
    { name: "Home", url: input.siteUrl },
    { name: input.categoryName, url: `${input.siteUrl}/${input.categoryName}` },
  ];
  if (input.parentCityName && input.parentCityName !== input.locationName) {
    items.push({ name: input.parentCityName, url: input.siteUrl });
  }
  items.push({ name: input.locationName, url: `${input.siteUrl}${input.urlPath}` });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildLocalBusinessSchema(input: LocationPageSeoInput) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${input.categoryName} - ${input.locationName}`,
    url: `${input.siteUrl}${input.urlPath}`,
    areaServed: input.locationName,
  };
}

export function buildFaqSchema(faqs?: { question: string; answer: string }[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
