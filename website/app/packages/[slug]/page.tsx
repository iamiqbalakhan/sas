import { notFound } from "next/navigation";
import JsonLd, { breadcrumbSchema } from "@/components/seo/JsonLd";
import { absoluteUrl, isCmsNotFound } from "@/lib/cms";
import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  FlaskConical,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import packagesService, { Package } from "@/services/packages.service";
import PackageBookingCard from "@/components/packages/PackageBookingCard";

export const revalidate = 60;

interface PackagePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  try {
    const packages = await packagesService.getPublicPackages({
      limit: 50,
    });

    return packages.map((pkg) => ({
      slug: pkg.slug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PackagePageProps) {
  const { slug } = await params;

  try {
    const packageData = await packagesService.getPublicPackage(slug);

    return buildMetadata({
      path: `/packages/${packageData.slug}`,
      title: packageData.title,
      description: packageData.metaDescription || packageData.tagline,
      image: packageData.heroImage,
      seo: packageData.seo,
    });
  } catch {
    return {
      title: "Health Package",
    };
  }
}

export default async function PackageDetailPage({ params }: PackagePageProps) {
  const { slug } = await params;

  let packageData: Package | null = null;

  try {
    packageData = await packagesService.getPublicPackage(slug);
  } catch (error) {
    // Only a real 404 from the CMS means "not found"; other failures are thrown so the
    // last good copy of the page stays live instead of a cached 404.
    if (!isCmsNotFound(error)) throw error;
    packageData = null;
  }

  if (!packageData) {
    notFound(); // real 404 status, not a soft 404
  }

  const price =
    packageData.pricing.amount > 0
      ? `${packageData.pricing.currency} ${packageData.pricing.amount}`
      : packageData.pricing.displayPrice || "Price on request";

  const category = formatCategory(packageData.category);

  const packageLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: packageData.title,
    description: packageData.metaDescription || packageData.tagline,
    image: packageData.heroImage || undefined,
    url: absoluteUrl(`/packages/${packageData.slug}`),
    category: "Home lab test package",
    brand: { "@type": "Brand", name: "Sila Al Shifa Home Healthcare" },
    offers:
      packageData.pricing?.amount > 0
        ? { "@type": "Offer", price: packageData.pricing.amount, priceCurrency: packageData.pricing.currency || "AED", availability: "https://schema.org/InStock", url: absoluteUrl(`/packages/${packageData.slug}`) }
        : undefined,
  };

  return (
    <main className="min-h-screen bg-[var(--ba-paper)]">
      <JsonLd data={[packageLd, breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Packages", path: "/packages" }, { name: packageData.title, path: `/packages/${packageData.slug}` }])]} />
      <section className="border-b border-[var(--ba-line)] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-5 lg:px-10">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--ba-navy)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All health packages
          </Link>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[var(--ba-navy-deep)]">
        <div className="relative mx-auto grid min-h-[560px] max-w-[1600px] items-center lg:min-h-[650px] lg:grid-cols-2">
          <div className="relative z-20 px-6 py-12 sm:px-10 lg:px-12 lg:py-16 xl:px-16">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[var(--ba-gold)]/40 bg-[var(--ba-gold)]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ba-gold-light)]">
                  {category}
                </span>

                {packageData.featured && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ba-gold)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ba-navy-deep)]">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
              </div>

              <h1 className="mt-7 font-display text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
                {packageData.title}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[var(--text-white-muted)] sm:text-lg sm:leading-8">
                {packageData.tagline}
              </p>

              <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
                <HeroStat
                  icon={FlaskConical}
                  label="Biomarkers"
                  value={`${packageData.biomarkers.totalCount}`}
                />
                <HeroStat
                  icon={Clock3}
                  label="Results"
                  value={packageData.reports.standardTurnaround}
                />
                <HeroStat icon={Home} label="Collection" value="At home" />
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/50">
                    Package price
                  </p>
                  <p className="mt-1 font-display text-2xl text-white sm:text-3xl">
                    {price}
                  </p>
                </div>

                <span className="hidden h-10 w-px bg-white/15 sm:block" />

                <p className="max-w-xs text-xs leading-5 text-white/60">
                  Professional home sample collection available across Dubai.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#book-package"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--ba-gold)] px-6 py-3 text-sm font-bold text-[var(--ba-navy-deep)] transition hover:bg-[var(--ba-gold-light)]"
                >
                  Book this package
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#included"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  View what's included
                </a>
              </div>
            </div>
          </div>

          <div className="relative min-h-[340px] overflow-hidden sm:min-h-[440px] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[55%]">
            <Image
              src={packageData.heroImage}
              alt={`${packageData.title} health package`}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 55vw"
              className="object-cover object-center"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ba-navy-deep)]/30 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[var(--ba-navy-deep)] lg:via-[var(--ba-navy-deep)]/35 lg:to-transparent" />
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--ba-line)] bg-white">
        <div className="mx-auto grid max-w-7xl md:grid-cols-3">
          <QuickBenefit
            icon={Home}
            title="Home collection"
            description="Sample collection at your preferred location."
          />

          <QuickBenefit
            icon={ShieldCheck}
            title="Professional care"
            description="Collected by a trained healthcare professional."
          />

          <QuickBenefit
            icon={CheckCircle2}
            title="Digital results"
            description="Laboratory reports delivered digitally."
          />
        </div>
      </section>

      <section
        id="included"
        className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24"
      >
        <div className="grid gap-14 lg:grid-cols-[1fr_360px] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="What's included"
              title="Everything covered in this package"
              description={packageData.description}
            />

            <div className="mt-10 space-y-5">
              {packageData.biomarkers.categories.map((categoryItem) => (
                <BiomarkerCategory
                  key={categoryItem.title}
                  title={categoryItem.title}
                  items={categoryItem.items}
                />
              ))}
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2">
              <InformationCard
                icon={Home}
                eyebrow="Home collection"
                title={packageData.homeCollection.title}
                description={packageData.homeCollection.description}
              />

              <InformationCard
                icon={Clock3}
                eyebrow="Reporting"
                title={packageData.reports.title}
                description={packageData.reports.description}
              />
            </div>

            <div className="mt-14">
              <SectionHeading
                eyebrow="Before your test"
                title={packageData.preparation.title}
                description="A few simple steps can help make your sample collection smoother."
              />

              <div className="mt-7 rounded-[28px] border border-[var(--ba-line)] bg-white p-6 sm:p-8">
                <div className="space-y-4">
                  {packageData.preparation.points.map((point, index) => (
                    <div
                      key={`${point}-${index}`}
                      className="flex items-start gap-4"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ba-sage)]/10 text-[var(--ba-sage)]">
                        <Check className="h-4 w-4" />
                      </div>

                      <p className="pt-1 text-sm leading-6 text-[var(--text-body)]">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-14">
              <SectionHeading
                eyebrow="Your collection"
                title="Convenient testing at your location"
                description={packageData?.homeCollection?.description}
              />

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {packageData?.homeCollection?.locations.map((location) => (
                  <div
                    key={location}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--ba-line)] bg-white p-4"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
                      <MapPin className="h-4 w-4" />
                    </div>

                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {location}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:relative">
            <div className="lg:sticky lg:top-8">
              <PackageBookingCard
                packageData={{
                  id: packageData.id,
                  slug: packageData.slug,
                  title: packageData.title,
                  amount: Number(packageData.pricing.amount || 0),
                  currency: packageData.pricing.currency || "AED",
                  displayPrice: packageData.pricing.displayPrice,
                  biomarkersCount: packageData.biomarkers.totalCount,
                  turnaround: packageData.reports.standardTurnaround,
                }}
              />

              <div className="mt-4 rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-cream)] p-5">
                <div className="flex gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ba-sage)]" />

                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Professional home collection
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-body)]">
                      Your sample can be collected at your preferred location in
                      Dubai.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function BiomarkerCategory({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-[28px] border border-[var(--ba-line)] bg-white p-6 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-xl text-[var(--text-primary)]">
          {title}
        </h3>

        <span className="rounded-full bg-[var(--ba-cream)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
          {items.length} included
        </span>
      </div>

      <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ba-sage)]" />

            <span className="text-sm leading-6 text-[var(--text-body)]">
              {item}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InformationCard({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: typeof Home;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[28px] border border-[var(--ba-line)] bg-[var(--ba-cream)] p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
        <Icon className="h-5 w-5" />
      </div>

      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ba-gold)]">
        {eyebrow}
      </p>

      <h3 className="mt-2 font-display text-xl text-[var(--text-primary)]">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">
        {description}
      </p>
    </div>
  );
}

function QuickBenefit({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Home;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-[var(--ba-line)] p-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 lg:px-8">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
          <Icon className="h-4.5 w-4.5" />
        </div>

        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-[var(--text-body)]">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function HeroStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FlaskConical;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
      <Icon className="h-4 w-4 text-[var(--ba-gold)]" />

      <p className="mt-3 text-[10px] uppercase tracking-[0.15em] text-white/45">
        {label}
      </p>

      <p className="mt-1 line-clamp-1 text-sm font-bold text-white">{value}</p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--ba-gold)]">
        {eyebrow}
      </p>

      <h2 className="mt-2 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-sm leading-7 text-[var(--text-body)]">
          {description}
        </p>
      )}
    </div>
  );
}

function PackageNotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[var(--ba-paper)] px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
          <FlaskConical className="h-6 w-6" />
        </div>

        <h1 className="mt-5 font-display text-3xl text-[var(--text-primary)]">
          Package not found
        </h1>

        <p className="mt-3 text-sm leading-6 text-[var(--text-body)]">
          The health package you are looking for is no longer available.
        </p>

        <Link
          href="/packages"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--ba-navy-deep)] px-5 py-3 text-sm font-semibold text-white"
        >
          View all packages
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}

function formatCategory(category?: string) {
  if (!category) return "Health";

  return category
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
