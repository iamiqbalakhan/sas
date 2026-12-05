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

type ServiceLink = { slug: string; title: string; tagline?: string | null };

export function organizationSchema(site: SiteSettings, services: ServiceLink[] = []) {
  const o: Organization = site.seo.organization;
  const url = site.seo.siteUrl;
  // MedicalBusiness is a kind of LocalBusiness; naming both helps tools that only look for LocalBusiness.
  const type = o.type === "HomeHealthCareService" || !o.type || o.type === "MedicalBusiness" ? ["MedicalBusiness", "LocalBusiness"] : o.type;
  const logo = o.logo || `${url}/SAS-logo.png`;
  const rating = o.rating?.value && o.rating?.count
    ? { "@type": "AggregateRating", ratingValue: o.rating.value, reviewCount: o.rating.count }
    : undefined;

  return clean({
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}/#organization`,
    name: o.name,
    legalName: o.legalName,
    url,
    logo,
    image: logo,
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
    contactPoint: o.phone
      ? clean({ "@type": "ContactPoint", contactType: "customer service", telephone: o.phone, email: o.email, areaServed: "AE" })
      : undefined,
    // The services on the site, so an agent can see what the business offers.
    hasOfferCatalog: services.length
      ? {
          "@type": "OfferCatalog",
          name: "Home healthcare services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: clean({ "@type": "Service", name: s.title, description: s.tagline || undefined, url: `${url}/services/${s.slug}` }),
          })),
        }
      : undefined,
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
