import type { MetadataRoute } from "next";
import { getSite } from "@/lib/cms";

// Built from Admin → Settings → AI search: each AI crawler can be allowed or blocked.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSite();
  const disallow = site.robots.disallow?.length ? site.robots.disallow : ["/api/"];
  const ai = Object.entries(site.robots.aiCrawlers ?? {});

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      ...ai.filter(([, ok]) => ok).map(([bot]) => ({ userAgent: bot, allow: "/", disallow })),
      ...ai.filter(([, ok]) => !ok).map(([bot]) => ({ userAgent: bot, disallow: "/" })),
    ],
    sitemap: `${site.seo.siteUrl}/sitemap.xml`,
    host: site.seo.siteUrl,
  };
}
