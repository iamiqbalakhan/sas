// Server-side helpers for CMS content (Laravel API). Cached by Next.js and
// refreshed every few minutes, so admin edits show up without a redeploy.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1/public").replace(/\/$/, "");
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sashomecares.com").replace(/\/$/, "");

export type Seo = {
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  ogImage?: string | null;
  noindex?: boolean;
};

export type Organization = {
  type: string;
  name: string;
  legalName?: string;
  logo?: string;
  phone?: string;
  email?: string;
  streetAddress?: string;
  locality?: string;
  region?: string;
  country?: string;
  latitude?: string;
  longitude?: string;
  priceRange?: string;
  openingHours?: string;
  areaServed?: string[];
  sameAs?: string[];
  googleMapsUrl?: string;
  rating?: { value?: string; count?: string };
};

export type SiteSettings = {
  seo: {
    siteName: string;
    siteUrl: string;
    titleTemplate: string;
    defaultTitle: string;
    defaultDescription: string;
    defaultOgImage?: string;
    twitterHandle?: string;
    googleVerification?: string;
    bingVerification?: string;
    organization: Organization;
  };
  robots: { aiCrawlers: Record<string, boolean>; disallow: string[] };
  llmsEnabled: boolean;
  footerPages: { title: string; href: string }[];
  /** Admin → Settings → Site settings */
  contact?: { name?: string; tagline?: string; email?: string; phone?: string; whatsapp?: string; address?: string };
  analytics?: { googleAnalyticsId?: string; metaPixelId?: string };
  theme?: { primaryColor?: string; defaultMode?: "light" | "dark" | "system" };
  /** Admin → Settings → Leads & pop-up */
  leadCapture?: import("@/components/leads/types").LeadCaptureConfig;
};

export const FALLBACK_SITE: SiteSettings = {
  seo: {
    siteName: "Sila Al Shifa Home Healthcare",
    siteUrl: SITE_URL,
    titleTemplate: "%s | SAS Homecares Dubai",
    defaultTitle: "SAS Homecares | Doctors & Nurses at Home in Dubai",
    defaultDescription: "DHA-licensed doctors and nurses at your door in 30 minutes.",
    organization: { type: "MedicalBusiness", name: "Sila Al Shifa Home Healthcare", phone: "+971547306263", email: "info@sashomecares.com" },
  },
  robots: { aiCrawlers: {}, disallow: ["/api/"] },
  llmsEnabled: true,
  footerPages: [],
};

export async function cmsGet<T>(path: string, revalidate = 300): Promise<T | null> {
  // Retry short CMS hiccups (shared-hosting MySQL connection limit gives brief 500s under bursts).
  for (const delay of [0, 700, 2000, 5000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
      if (res.status >= 500 || res.status === 429) continue;
      if (!res.ok) return null;
      const json = await res.json();
      return (json?.data ?? null) as T;
    } catch {
      continue;
    }
  }
  return null;
}

export async function getSite(): Promise<SiteSettings> {
  return (await cmsGet<SiteSettings>("/site", 300)) ?? FALLBACK_SITE;
}

export function absoluteUrl(path: string, base = SITE_URL): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Plain text from HTML (for meta descriptions / JSON-LD). */
export function stripHtml(html?: string | null, max = 300): string {
  const text = (html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** True when an axios error from the CMS is a real 404 (the item doesn't exist), not an outage. */
export function isCmsNotFound(error: unknown): boolean {
  return (error as { response?: { status?: number } } | null)?.response?.status === 404;
}
