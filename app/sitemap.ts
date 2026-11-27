import type { MetadataRoute } from "next";
import { cmsGet, SITE_URL } from "@/lib/cms";

export const revalidate = 3600;

type Entry = { path: string; lastModified: string | null; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] };

const staticPages: Entry[] = [
  { path: "", lastModified: null, priority: 1, changeFrequency: "weekly" },
  { path: "/services", lastModified: null, priority: 0.9, changeFrequency: "weekly" },
  { path: "/packages", lastModified: null, priority: 0.9, changeFrequency: "weekly" },
  { path: "/create-your-own-test", lastModified: null, priority: 0.8, changeFrequency: "weekly" },
  { path: "/knowledge-base", lastModified: null, priority: 0.8, changeFrequency: "weekly" },
  { path: "/blogs", lastModified: null, priority: 0.8, changeFrequency: "daily" },
  { path: "/book-appointment", lastModified: null, priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", lastModified: null, priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", lastModified: null, priority: 0.6, changeFrequency: "monthly" },
];

// Every published service, package, blog, page and knowledge-base article (noindex ones are left out by the API).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamic = (await cmsGet<Entry[]>("/sitemap", 3600)) ?? [];
  const seen = new Set<string>();

  return [...staticPages, ...dynamic]
    .filter((e) => (seen.has(e.path) ? false : (seen.add(e.path), true)))
    .map((e) => ({
      url: `${SITE_URL}${e.path}`,
      lastModified: e.lastModified ? new Date(e.lastModified) : undefined,
      changeFrequency: e.changeFrequency,
      priority: e.priority,
    }));
}
