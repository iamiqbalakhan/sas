import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  FlaskConical,
  Home,
  ShieldCheck,
} from "lucide-react";

import packagesService, { Package } from "@/services/packages.service";
import { FaWhatsapp } from "react-icons/fa6";

export const revalidate = 60;

export function generateMetadata() {
  return buildMetadata({
    path: "/packages",
    title: "Health Check Packages at Home in Dubai",
    description: "Full body check-ups, hormone panels, vitamin tests and other lab test packages with sample collection at your home in Dubai, Sharjah and Ajman.",
  });
}

export default async function PackagesPage() {
  let packages: Package[] = [];

  try {
    packages = await packagesService.getPublicPackages({
      limit: 50,
    });
  } catch {
    packages = [];
  }

  return (
    <main className="min-h-screen bg-[var(--ba-paper)]">
      <section className="border-b border-[var(--ba-line)] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--ba-gold)]">
              Health screening
            </p>

            <h1 className="mt-4 font-display text-4xl leading-tight text-[var(--text-primary)] sm:text-5xl">
              Health packages
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--text-body)]">
              Comprehensive health screening packages with professional sample
              collection at your home, office or preferred location in Dubai.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        {packages.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} packageData={pkg} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function PackageCard({ packageData }: { packageData: Package }) {
  const price =
    packageData.pricing.amount > 0
      ? `${packageData.pricing.currency} ${packageData.pricing.amount}`
      : packageData.pricing.displayPrice || "Price on request";

  const category = formatCategory(packageData.category);

  const included = packageData.biomarkers.categories
    ?.flatMap((item) => item.items)
    .slice(0, 4);

  const remaining = packageData.biomarkers.totalCount - (included?.length || 0);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[var(--ba-line)] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[var(--ba-gold)]/50 hover:shadow-[0_20px_50px_rgba(13,29,51,0.10)]">
      <Link
        href={`/packages/${packageData.slug}`}
        className="relative block h-[250px] overflow-hidden bg-[var(--ba-cream)]"
      >
        <Image
          src={packageData.heroImage}
          alt={packageData.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute left-5 top-5">
          <span className="inline-flex rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ba-navy)] shadow-sm backdrop-blur-sm">
            {category}
          </span>
        </div>

        {packageData.featured && (
          <div className="absolute right-5 top-5">
            <span className="inline-flex rounded-full bg-[var(--ba-gold)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ba-navy-deep)] shadow-sm">
              Featured
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="border-b border-[var(--ba-line)] px-6 pb-6 pt-6">
          <Link href={`/packages/${packageData.slug}`}>
            <h2 className="font-display text-[26px] leading-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--ba-navy)]">
              {packageData.title}
            </h2>
          </Link>

          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--text-body)]">
            {packageData.tagline}
          </p>
        </div>

        <div className="px-6 pt-6">
          <div className="grid grid-cols-2 divide-x divide-[var(--ba-line)] rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)]">
            <div className="px-4 py-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[var(--ba-gold)]" />

                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  Tests included
                </span>
              </div>

              <p className="mt-2 text-base font-bold text-[var(--text-primary)]">
                {packageData.biomarkers.totalCount}
              </p>
            </div>

            <div className="px-4 py-4">
              <div className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-[var(--ba-gold)]" />

                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  Results
                </span>
              </div>

              <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                {packageData.reports.standardTurnaround}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Included in this package
          </p>

          <div className="mt-4 space-y-2.5">
            {included?.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--ba-sage)]/10">
                  <Check className="h-2.5 w-2.5 text-[var(--ba-sage)]" />
                </span>

                <span className="line-clamp-1 text-sm leading-5 text-[var(--text-body)]">
                  {item}
                </span>
              </div>
            ))}
          </div>

          {remaining > 0 && (
            <Link
              href={`/packages/${packageData.slug}#included`}
              className="mt-4 inline-flex text-xs font-semibold text-[var(--ba-navy)] transition-colors hover:text-[var(--ba-gold)]"
            >
              View all {packageData.biomarkers.totalCount} tests
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="mt-auto px-6 pb-6 pt-7">
          <div className="border-t border-[var(--ba-line)] pt-5">
            <div className="flex items-end justify-between gap-5">
              <div>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  Package price
                </p>

                <p className="mt-1 font-display text-[25px] leading-none text-[var(--text-primary)]">
                  {price}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={`https://wa.me/971547306263?text=${encodeURIComponent(
                    `Hello SAS Homecares, I am interested in the ${packageData.title} health package. Please share more details and help me book an appointment.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Enquire about ${packageData.title} on WhatsApp`}
                  title="Enquire on WhatsApp"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#25D366] text-white transition-colors hover:bg-[#20bd5a]"
                >
                  <FaWhatsapp className="h-6 w-6" />
                </a>

                <Link
                  href={`/packages/${packageData.slug}`}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--ba-navy-deep)] px-4 text-xs font-bold text-white transition-all duration-200 hover:bg-[var(--ba-navy)]"
                >
                  View details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
 
            </div>
          </div>
        </div>
      </div>

      <div className="h-0.5 origin-left scale-x-0 bg-[var(--ba-gold)] transition-transform duration-300 group-hover:scale-x-100" />
    </article>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FlaskConical;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--ba-cream)] px-4 py-3.5">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-[var(--ba-gold)]" />

        <span className="text-[11px] text-[var(--text-muted)]">{label}</span>
      </div>

      <p className="mt-1.5 line-clamp-1 text-sm font-bold text-[var(--text-primary)]">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-[var(--ba-line)] bg-white px-6 py-16 text-center">
      <FlaskConical className="mx-auto h-8 w-8 text-[var(--ba-gold)]" />

      <h2 className="mt-5 font-display text-2xl text-[var(--text-primary)]">
        Packages are currently unavailable
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--text-body)]">
        Please check back shortly for available health screening packages.
      </p>
    </div>
  );
}

function formatCategory(category?: string) {
  if (!category) return "Health";

  return category
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
