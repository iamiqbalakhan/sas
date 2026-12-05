import { getSite } from "@/lib/cms";

export const revalidate = 300;

// How AI systems may use the site's content (https://contentsignals.org):
// search and AI answers that link back are allowed, model training is not.
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";

// Built from Admin → Settings → AI search: each AI crawler can be allowed or blocked.
// A route handler (not app/robots.ts) so robots.txt can carry the Content-Signal line.
export async function GET() {
  const site = await getSite();
  const disallow = site.robots.disallow?.length ? site.robots.disallow : ["/api/"];
  const ai = Object.entries(site.robots.aiCrawlers ?? {});
  const siteUrl = site.seo.siteUrl.replace(/\/$/, "");

  const group = (agent: string, lines: string[]) => [`User-Agent: ${agent}`, ...lines].join("\n");
  const allowed = ["Allow: /", ...disallow.map((d) => `Disallow: ${d}`)];

  const body = [
    group("*", [`Content-Signal: ${CONTENT_SIGNAL}`, ...allowed]),
    ...ai.filter(([, ok]) => ok).map(([bot]) => group(bot, [`Content-Signal: ${CONTENT_SIGNAL}`, ...allowed])),
    ...ai.filter(([, ok]) => !ok).map(([bot]) => group(bot, ["Disallow: /"])),
    `Sitemap: ${siteUrl}/sitemap.xml`,
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
