import { NodeHtmlMarkdown } from "node-html-markdown";
import { API_URL, SITE_URL } from "@/lib/cms";

// Markdown version of any page, for AI agents. Reached through middleware.ts:
//   - /about.md, /index.md ...            (explicit .md URL, cacheable)
//   - /about with "Accept: text/markdown" (content negotiation, never cached by the CDN)
// It reads the page's own HTML and converts the <main> part, so it always matches what people see.

export const dynamic = "force-dynamic";

const nhm = new NodeHtmlMarkdown({ ignore: ["script", "style", "noscript", "svg", "button", "form", "iframe", "template", "dialog"], maxConsecutiveNewlines: 2 });

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function meta(html: string, re: RegExp): string {
  const m = html.match(re);
  return m ? decode(m[1]).trim() : "";
}

function toMarkdown(html: string, url: string): { markdown: string; canonical: string } {
  const title = meta(html, /<title[^>]*>([^<]*)<\/title>/i);
  const description = meta(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const canonical = meta(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i) || url;

  const start = html.search(/<main[\s>]/i);
  const end = html.lastIndexOf("</main>");
  const main = start >= 0 && end > start ? html.slice(start, end + 7) : html;

  const body = nhm
    .translate(main)
    // Next/Image URLs -> the original image URL.
    .replace(/\/_next\/image\?url=([^&)\s]+)[^)\s]*/g, (_, u) => decodeURIComponent(u))
    // Site-relative links -> absolute, so they work outside the site.
    .replace(/\]\(\//g, `](${SITE_URL}/`)
    .replace(/!\[\]\([^)]*\)\s*/g, "")
    .trim();

  const front = ["---", `title: ${JSON.stringify(title)}`, description && `description: ${JSON.stringify(description)}`, `url: ${canonical}`, "---"]
    .filter(Boolean)
    .join("\n");

  return { markdown: `${front}\n\n${body}\n`, canonical };
}

export async function GET(req: Request, { params }: { params: { path?: string[] } }) {
  const path = "/" + (params.path ?? []).map(encodeURIComponent).join("/");
  const negotiated = req.headers.get("x-md-negotiated") === "1";
  const origin = (process.env.INTERNAL_SITE_ORIGIN || new URL(req.url).origin).replace(/\/$/, "");

  const headers: Record<string, string> = {
    "Content-Type": "text/markdown; charset=utf-8",
    Vary: "Accept",
    // Negotiated answers share the page URL with the HTML, so the CDN must not keep them.
    "Cache-Control": negotiated ? "private, no-store" : "public, max-age=300, s-maxage=300",
    "X-Robots-Tag": "noindex",
  };

  // Homepage: the llms.txt summary from the CMS is the best Markdown overview of the whole site.
  if (path === "/") {
    const llms = await fetch(`${API_URL}/llms.txt`, { next: { revalidate: 3600 } }).catch(() => null);
    if (llms?.ok) {
      return new Response(await llms.text(), { headers: { ...headers, Link: `<${SITE_URL}/>; rel="canonical"` } });
    }
  }

  const res = await fetch(`${origin}${path}`, {
    headers: { Accept: "text/html", "x-md-internal": "1" },
    cache: "no-store",
  }).catch(() => null);

  if (!res || !res.ok || !(res.headers.get("content-type") || "").includes("text/html")) {
    return new Response("# Page not found\n", { status: res?.status === 410 ? 410 : 404, headers: { ...headers, "Cache-Control": "no-store" } });
  }

  const { markdown, canonical } = toMarkdown(await res.text(), `${SITE_URL}${path === "/" ? "" : path}`);
  return new Response(markdown, { headers: { ...headers, Link: `<${canonical}>; rel="canonical"` } });
}
