import type { Metadata } from "next";
import { absoluteUrl, getSite, type Seo } from "./cms";

type Input = {
  path: string; // canonical path, e.g. "/services/doctor-at-home"
  title: string;
  description?: string | null;
  image?: string | null;
  seo?: Seo | null; // per-record overrides from the CMS
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
};

/** One place that turns CMS SEO fields into Next.js metadata (title, canonical, Open Graph, Twitter, robots). */
export async function buildMetadata(input: Input): Promise<Metadata> {
  const site = await getSite();
  const seo = input.seo ?? {};
  const title = seo.title || input.title;
  const description = seo.description || input.description || site.seo.defaultDescription;
  const image = seo.ogImage || input.image || site.seo.defaultOgImage || undefined;
  const canonical = seo.canonical || absoluteUrl(input.path, site.seo.siteUrl);

  return {
    // A custom SEO title is used exactly as typed; otherwise the site template adds the brand.
    title: seo.title ? { absolute: seo.title } : title,
    description,
    alternates: { canonical },
    robots: seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? "website",
      url: canonical,
      siteName: site.seo.siteName,
      title,
      description,
      locale: "en_AE",
      images: image ? [{ url: image }] : undefined,
      ...(input.type === "article" ? { publishedTime: input.publishedTime ?? undefined, modifiedTime: input.modifiedTime ?? undefined } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}
