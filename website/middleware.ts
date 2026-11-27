import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

// Applies the redirects managed in Admin → SEO → Redirects (301 / 302 / 410).

type Rule = { from: string; to: string | null; status: number; prefix: boolean };

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const TTL_MS = 60_000;
let cache: { rules: Rule[]; at: number } | null = null;

async function rules(): Promise<Rule[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.rules;
  try {
    const res = await fetch(`${API_URL}/redirects`, { cache: "no-store" });
    const json = await res.json();
    cache = { rules: Array.isArray(json?.data) ? json.data : [], at: Date.now() };
  } catch {
    cache = { rules: cache?.rules ?? [], at: Date.now() };
  }
  return cache.rules;
}

function normalize(path: string): string {
  return path === "/" ? "/" : path.replace(/\/+$/, "");
}

function match(path: string, list: Rule[]): Rule | undefined {
  const exact = list.find((r) => r.from === path);
  if (exact) return exact;
  return list
    .filter((r) => r.prefix && (path + "/").startsWith(r.from.replace(/\/$/, "") + "/"))
    .sort((a, b) => b.from.length - a.from.length)[0];
}

export async function middleware(req: NextRequest, event: NextFetchEvent) {
  const path = normalize(decodeURIComponent(req.nextUrl.pathname));
  const rule = API_URL ? match(path, await rules()) : undefined;

  if (rule) {
    event.waitUntil(
      fetch(`${API_URL}/redirect-hit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: rule.from }),
      }).catch(() => undefined),
    );

    if (rule.status === 410 || !rule.to) {
      return new NextResponse("This page has been removed.", { status: 410, headers: { "Content-Type": "text/plain" } });
    }
    // Old URL → final URL in a single 301 (no chains), keeping utm_* parameters.
    const target = new URL(rule.to, req.nextUrl.origin);
    if (!rule.to.includes("?")) target.search = req.nextUrl.search; // keep utm_* etc.
    return NextResponse.redirect(target, rule.status === 302 ? 302 : 301);
  }

  // No rule: still drop a trailing slash in one hop (Next's own slash redirect is disabled in next.config).
  if (req.nextUrl.pathname !== "/" && req.nextUrl.pathname.endsWith("/")) {
    return NextResponse.redirect(new URL(path + req.nextUrl.search, req.nextUrl.origin), 308);
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals and static files.
  matcher: ["/((?!_next/|api/|favicon.ico|images/|.*\\.(?:png|jpe?g|webp|svg|gif|ico|css|js|woff2?|txt|xml)$).*)"],
};
