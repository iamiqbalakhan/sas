import { absoluteUrl, type Organization, type SiteSettings } from "@/lib/cms";

/** Renders schema.org structured data. `<` is escaped so CMS text can't break out of the script tag. */
export default function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const clean = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))) as T;

export function organizationSchema(site: SiteSettings) {
  const o: Organization = site.seo.organization;
  const url = site.seo.siteUrl;
  const rating = o.rating?.value && o.rating?.count
    ? { "@type": "AggregateRating", ratingValue: o.rating.value, reviewCount: o.rating.count }
    : undefined;

  return clean({
    "@context": "https://schema.org",
    "@type": o.type === "HomeHealthCareService" ? ["MedicalBusiness", "LocalBusiness"] : o.type || "MedicalBusiness",
    "@id": `${url}/#organization`,
    name: o.name,
    legalName: o.legalName,
    url,
    logo: o.logo,
    image: o.logo,
    telephone: o.phone,
    email: o.email,
    priceRange: o.priceRange,
    address: o.streetAddress
      ? clean({ "@type": "PostalAddress", streetAddress: o.streetAddress, addressLocality: o.locality, addressRegion: o.region, addressCountry: o.country })
      : undefined,
    geo: o.latitude && o.longitude ? { "@type": "GeoCoordinates", latitude: o.latitude, longitude: o.longitude } : undefined,
    openingHours: o.openingHours,
    areaServed: o.areaServed?.map((name) => ({ "@type": "City", name })),
    hasMap: o.googleMapsUrl,
    sameAs: o.sameAs,
    aggregateRating: rating,
  });
}

export function websiteSchema(site: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.seo.siteUrl}/#website`,
    url: site.seo.siteUrl,
    name: site.seo.siteName,
    publisher: { "@id": `${site.seo.siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${site.seo.siteUrl}/knowledge-base?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  };
}
