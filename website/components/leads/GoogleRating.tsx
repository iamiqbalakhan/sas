import type { SiteSettings } from "@/lib/cms";

/** Fallback if Admin → Settings → SEO → Google rating is empty (checked on Google, 5 Dec 2026). */
const FALLBACK = { value: "4.9", count: "82", url: "https://share.google/kcBUmDDczp5LnW9kP" };

export type RatingInfo = { value: string; count: string; url: string };

export function ratingFromSite(site?: SiteSettings | null): RatingInfo {
  const o = site?.seo?.organization;
  const value = o?.rating?.value?.toString().trim();
  const count = o?.rating?.count?.toString().trim();
  return value && count
    ? { value, count, url: o?.googleMapsUrl || FALLBACK.url }
    : { ...FALLBACK, url: o?.googleMapsUrl || FALLBACK.url };
}

function Stars() {
  return (
    <span className="inline-flex text-[#FBBC04]" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L10 14.9l-5.25 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  );
}

/** "4.9 ★★★★★ 82 Google reviews": links to the Google Business profile. No JS, fixed height. */
export default function GoogleRating({ rating, dark = false, className = "" }: { rating: RatingInfo; dark?: boolean; className?: string }) {
  return (
    <a
      href={rating.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Rated ${rating.value} out of 5 from ${rating.count} Google reviews`}
      className={`inline-flex h-8 items-center gap-2 text-xs font-semibold ${dark ? "text-white/85" : "text-[var(--ba-navy-deep)]"} ${className}`}
    >
      <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      <span>{rating.value}</span>
      <Stars />
      <span className={dark ? "text-white/60" : "text-[var(--ba-navy-deep)]/60"}>{rating.count} Google reviews</span>
    </a>
  );
}
