import Link from "next/link";
import { API_URL } from "@/lib/cms";
import NotFoundBeacon from "@/components/seo/NotFoundBeacon";

export const metadata = { title: "Page not found", robots: { index: false } };

// Every missed URL is reported to Admin → SEO → 404 monitor, where it can be fixed with one click.
export default function NotFound() {
  return (
    <section className="bg-cream">
      <NotFoundBeacon apiUrl={API_URL} />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-dark">Error 404</p>
        <h1 className="mt-4 font-display text-4xl text-teal md:text-5xl">We couldn&apos;t find that page</h1>
        <p className="mt-4 max-w-xl text-gray-600">
          It may have moved when we updated our website. Try one of these, or call us 24/7 on{" "}
          <a className="font-semibold text-teal underline" href="tel:+971547306263">+971 54 730 6263</a>.
        </p>
        <div className="mt-10 grid w-full gap-3 sm:grid-cols-2">
          {[
            ["/services", "Our home healthcare services"],
            ["/packages", "Health check packages"],
            ["/create-your-own-test", "Lab tests at home"],
            ["/knowledge-base", "Answers to common questions"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="rounded-card border border-sage bg-white px-5 py-4 font-medium text-teal shadow-sm transition hover:border-gold">
              {label} →
            </Link>
          ))}
        </div>
        <Link href="/" className="mt-10 rounded-full bg-teal px-6 py-3 font-semibold text-white hover:bg-teal-light">Back to homepage</Link>
      </div>
    </section>
  );
}
