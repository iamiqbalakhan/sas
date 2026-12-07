import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import servicesService, { Service } from "@/services/services.service";
import ServiceBookingModal, {
  ServiceBookingOption,
} from "@/components/services/ServiceBookingModal";
import ServiceBookingTrigger from "@/components/services/ServiceBookingTrigger";
import GoogleRating, { ratingFromSite } from "@/components/leads/GoogleRating";
import packagesService, { Package } from "@/services/packages.service";
import { FaWhatsapp } from "react-icons/fa6";
import JsonLd, { breadcrumbSchema } from "@/components/seo/JsonLd";
import { absoluteUrl, getSite, isCmsNotFound } from "@/lib/cms";
import { buildMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  try {
    const services = await servicesService.getPublicServices({ limit: 50 });

    return services
      .filter((service) => service.slug !== "iv-therapy-at-home")
      .map((service) => ({
        slug: service.slug,
      }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const service = await servicesService.getPublicService(slug);

    return buildMetadata({
      path: `/services/${service.slug}`,
      title: service.title,
      description: service.metaDescription || service.tagline,
      image: service.heroImage,
      seo: service.seo,
    });
  } catch {
    return {};
  }
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let service: Service;

  try {
    service = await servicesService.getPublicService(slug);
  } catch (error) {
    // Only a real 404 from the CMS means "not found". Any other failure (CMS down, database busy)
    // is thrown, so Next keeps serving the last good copy instead of caching a 404 page.
    if (isCmsNotFound(error)) notFound();
    throw error;
  }

  let packages: Package[] = [];

  if (slug === "lab-test-at-home") {
    try {
      packages = await packagesService.getPublicPackages({
        limit: 6,
      });
    } catch {
      packages = [];
    }
  }

  const heroImage = service.heroImage || service.intro.image;

  const bookingOptions: ServiceBookingOption[] = (
    service.offerings?.items || []
  ).map((item: any, index: number) => {
    const optionSlug = `${service.slug}-${index + 1}`;

    return {
      id: optionSlug,
      slug: optionSlug,
      title: String(item.title),
      description: item.detail ?? item.description ?? "",
      price: item.price !== undefined ? Number(item.price) : undefined,
      currency: item.currency ?? "AED",
      displayPrice: item.displayPrice,
      duration: item.duration ?? "",
      image: item.image,
    };
  });

  const site = await getSite();
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.navLabel,
    description: service.metaDescription || service.tagline,
    url: absoluteUrl(`/services/${service.slug}`),
    image: service.heroImage || undefined,
    provider: { "@id": `${site.seo.siteUrl}/#organization` },
    areaServed: (site.seo.organization.areaServed ?? []).map((name) => ({ "@type": "City", name })),
  };

  return (
    <main className="bg-[var(--ba-paper)] text-[var(--text-primary)]">
      <JsonLd data={[serviceLd, breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: service.title, path: `/services/${service.slug}` }])]} />
      <section className="relative overflow-hidden bg-[var(--ba-navy-deep)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -top-28 h-[28rem] w-[28rem] rounded-full bg-[var(--accent)]/10 blur-3xl"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-[var(--accent)]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 lg:px-10 lg:pb-24">
          <nav className="mb-9 flex flex-wrap items-center gap-2 text-xs text-white/60">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>

            <ChevronRight size={13} />

            <Link href="/services" className="transition hover:text-white">
              Services
            </Link>

            <ChevronRight size={13} />

            <span className="font-medium text-[var(--accent)]">
              {service.navLabel}
            </span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white/85">
                <HeartPulse size={15} className="text-[var(--accent)]" />
                Home healthcare service
              </div>

              <h1 className="mt-6 max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {service.title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
                {service.tagline}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <ServiceBookingTrigger className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:-translate-y-0.5 hover:shadow-lg">
                  {service.intro.ctaLabel || "Book this service"}
                  <ArrowRight size={16} />
                </ServiceBookingTrigger>

                <Link
                  href="https://wa.me/971547306263"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <PhoneCall size={16} />
                  Talk to our team
                </Link>
              </div>
              <GoogleRating rating={ratingFromSite(site)} dark className="mt-4" />

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-white/70">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={15} className="text-[var(--accent)]" />
                  Care guidance
                </span>

                <span className="inline-flex items-center gap-2">
                  <MapPin size={15} className="text-[var(--accent)]" />
                  Convenient home care
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Image
                  src={heroImage}
                  alt={service.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute -bottom-5 left-4 right-4 rounded-xl border border-[var(--ba-line)] bg-white p-4 shadow-xl sm:left-6 sm:right-6 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                    <BadgeCheck size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Care planned around your needs
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-body)]">
                      Explore the available care options and arrange a visit.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {slug === "lab-test-at-home" && packages.length > 0 && (
        <section className="border-b border-[var(--ba-line)] bg-white py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ba-gold)]">
                  Popular health checks
                </p>

                <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Lab Test Packages
                </h2>

                <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">
                  Explore our health packages and enquire directly on WhatsApp.
                </p>
              </div>

              <Link
                href="/packages"
                className="mt-2 inline-flex w-fit items-center gap-1 text-sm font-semibold text-[var(--ba-navy)] hover:text-[var(--ba-gold)]"
              >
                View all packages
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {packages.map((pkg) => {
                const price =
                  pkg.pricing.amount > 0
                    ? `${pkg.pricing.currency} ${pkg.pricing.amount}`
                    : pkg.pricing.displayPrice || "Price on request";

                const message = `Hello SAS Homecares, I am interested in the ${pkg.title} health package (${price}). Please share more details and help me book an appointment.`;

                return (
                  <article
                    key={pkg.id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white transition hover:border-[var(--ba-gold)]/60 hover:shadow-lg"
                  >
                    <Link
                      href={`/packages/${pkg.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-[var(--ba-cream)]"
                    >
                      <Image
                        src={pkg.heroImage}
                        alt={pkg.title}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col p-3 sm:p-4">
                      <Link href={`/packages/${pkg.slug}`}>
                        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[var(--text-primary)] transition hover:text-[var(--ba-gold)] sm:text-base">
                          {pkg.title}
                        </h3>
                      </Link>

                      <p className="mt-2 min-h-12 text-base font-bold leading-6 text-[var(--text-primary)] sm:text-lg">
                        {price}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--ba-line)] pt-3">
                        <a
                          href={`https://wa.me/971547306263?text=${encodeURIComponent(message)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Enquire about ${pkg.title} on WhatsApp`}
                          title="Enquire on WhatsApp"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-white transition hover:bg-[#20bd5a]"
                        >
                          <FaWhatsapp className="h-6 w-6" />
                        </a>

                        <Link
                          href={`/packages/${pkg.slug}`}
                          className="inline-flex h-10 shrink-0 items-center justify-center gap-1 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:text-[var(--ba-gold)]"
                        >
                          View
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
          <div>
            <SectionLabel>{service.intro.eyebrow}</SectionLabel>

            <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {service.intro.heading}
            </h2>

            <p className="mt-5 max-w-xl text-base leading-7 text-[var(--text-body)]">
              {service.intro.paragraph}
            </p>

            <ServiceBookingTrigger className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] transition hover:gap-3">
              {service.intro.ctaLabel || "Arrange a visit"}
              <ArrowRight size={16} />
            </ServiceBookingTrigger>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white">
            <div className="border-b border-[var(--ba-line)] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <ClipboardCheck size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Care information
                  </h3>

                  <p className="mt-1 text-xs text-[var(--text-body)]">
                    Details about this service
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--ba-line)]">
              {service.whyChoose.points.map((point) => (
                <div key={point.title} className="flex gap-3 px-5 py-4 sm:px-6">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                    <Check size={14} />
                  </span>

                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {point.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-[var(--text-body)]">
                      {point.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {service.offerings.items.length > 0 && (
        <section className="border-y border-[var(--ba-line)] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <SectionLabel>{service.offerings.eyebrow}</SectionLabel>

                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  {service.offerings.heading}
                </h2>

                <p className="mt-4 max-w-2xl leading-7 text-[var(--text-body)]">
                  {service.offerings.paragraph}
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ba-line)] bg-[var(--ba-paper)] px-4 py-2 text-xs font-medium text-[var(--text-body)]">
                <Stethoscope size={15} className="text-[var(--accent)]" />
                Available care options
              </div>
            </div>

            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {service.offerings.items.map((item, index) => {
                const optionSlug = `${service.slug}-${index + 1}`;

                return (
                  <article
                    key={item.title}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_16px_40px_rgba(11,27,51,0.09)]"
                  >
                    <div className="relative aspect-[5/3] overflow-hidden bg-[var(--ba-paper)]">
                      <Image
                        src={item.image || heroImage}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)]">
                        {item.title}
                      </h3>

                      <p className="mt-3 flex-1 text-sm leading-6 text-[var(--text-body)]">
                        {item.detail}
                      </p>

                      <div className="mt-5 border-t border-[var(--ba-line)] pt-4">
                        <ServiceBookingTrigger
                          optionSlug={optionSlug}
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ba-navy-deep)] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-125"
                        >
                          Request this service
                          <ArrowRight size={15} />
                        </ServiceBookingTrigger>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="bg-[var(--ba-paper)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div>
              <SectionLabel>{service.process.eyebrow}</SectionLabel>

              <h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {service.process.heading}
              </h2>

              <p className="mt-4 max-w-md text-base leading-7 text-[var(--text-body)]">
                {service.process.paragraph}
              </p>

              <div className="mt-7 flex items-start gap-3 border-t border-[var(--ba-line)] pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-[var(--accent)]">
                  <CalendarDays size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Arrange your appointment
                  </p>

                  <p className="mt-1 text-sm leading-6 text-[var(--text-body)]">
                    Choose your service and continue to the booking process.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="relative space-y-4">
                <div className="absolute bottom-10 left-5 top-10 w-px bg-[var(--accent)]/30 sm:left-6" />

                {service.process.steps.map((step, index) => (
                  <div
                    key={step.number || index}
                    className="relative flex gap-4 rounded-xl border border-[var(--ba-line)] bg-white p-5 sm:gap-5 sm:p-6"
                  >
                    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-xs font-bold text-[var(--accent)] sm:h-12 sm:w-12">
                      {String(step.number || index + 1).padStart(2, "0")}
                    </div>

                    <div className="min-w-0 flex-1 pt-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                        Step {index + 1}
                      </p>

                      <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-4 rounded-xl bg-[var(--ba-navy-deep)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Ready to arrange your care?
                  </p>

                  <p className="mt-1 text-sm text-white/65">
                    Continue to book your selected service.
                  </p>
                </div>

                <ServiceBookingTrigger className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:brightness-95">
                  Book appointment
                  <ArrowRight size={15} />
                </ServiceBookingTrigger>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceBookingModal
        serviceId={service.id}
        serviceSlug={service.slug}
        serviceName={service.title}
        options={bookingOptions}
        buttonLabel="Book this service"
      />
    </main>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
      <span className="h-px w-6 bg-[var(--accent)]" />
      {children}
    </p>
  );
}
