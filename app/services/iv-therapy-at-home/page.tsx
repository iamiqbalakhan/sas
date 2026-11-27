import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  X,
} from "lucide-react";

import servicesService, { Service } from "@/services/services.service";
import DripCatalog from "./DripCatalog";
import ServiceBookingModal, {
  ServiceBookingOption,
} from "@/components/services/ServiceBookingModal";
import {
  comparison,
  drips,
  faqs,
  fallbackSteps,
  IMAGES,
  standards,
} from "./iv-drips.data";

// Set this to the slug of the IV therapy service in your API.
const SERVICE_SLUG = "iv-therapy-at-home";
const WHATSAPP = "https://wa.me/971547306263";

export const revalidate = 3600;

async function getService(): Promise<Service | null> {
  try {
    return await servicesService.getPublicService(SERVICE_SLUG);
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const service = await getService();
  const title = service?.title || "IV Therapy at Home";
  const description =
    service?.metaDescription ||
    "Explore IV drips at home in the UAE. Clinical assessment first, then a qualified nurse visits at your chosen time and location.";

  return {
    title: `${title} | SAS Homecares`,
    description,
    alternates: { canonical: "/services/iv-therapy-at-home" },
    openGraph: {
      title,
      description,
      images: [service?.heroImage || IMAGES.hero],
    },
  };
}

export default async function IVTherapyAtHomePage() {
  const service = await getService();

  const title = service?.title || "IV Therapy at Home";
  const tagline =
    service?.tagline ||
    "Choose from a range of IV drips, delivered at home by qualified healthcare professionals after a clinical assessment.";
  const heroImage = service?.heroImage || service?.intro?.image || IMAGES.hero;
  const bookingHref = "#book-service";
  const ctaLabel = service?.intro?.ctaLabel || "Request an appointment";

  const points = service?.whyChoose?.points?.length
    ? service.whyChoose.points
    : [
        {
          title: "Assessment comes first",
          detail: "Treatment is considered only after professional assessment.",
        },
        {
          title: "Care at your location",
          detail: "Arrange a visit at home, your office or your hotel.",
        },
        {
          title: "Guidance at every step",
          detail: "Our team explains the process, precautions and aftercare.",
        },
      ];

  const steps = service?.process?.steps?.length
    ? service.process.steps
    : fallbackSteps;

  const bookingOptions: ServiceBookingOption[] = drips.map(
    (drip: any, index: number) => ({
      id: String(drip.id ?? drip.slug ?? `drip-${index + 1}`),
      slug: String(drip.slug ?? drip.id ?? `drip-${index + 1}`),
      title: String(drip.title ?? drip.name ?? `IV Therapy ${index + 1}`),
      description: drip.description ?? drip.detail ?? drip.tagline ?? "",
      price:
        drip.price !== undefined
          ? Number(drip.price)
          : drip.pricing?.amount !== undefined
            ? Number(drip.pricing.amount)
            : undefined,
      currency: drip.currency ?? drip.pricing?.currency ?? "AED",
      displayPrice: drip.displayPrice ?? drip.pricing?.displayPrice,
      duration: drip.duration ?? drip.time ?? "",
      image: drip.image ?? undefined,
    }),
  );

  return (
    <main className="bg-[var(--ba-paper)] text-[var(--text-primary)]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[var(--ba-navy-deep)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -top-28 h-[28rem] w-[28rem] rounded-full bg-[var(--accent)]/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-emerald-700/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pb-24 lg:px-10">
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
              {service?.navLabel || "IV Therapy at Home"}
            </span>
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white/85">
                <HeartPulse size={15} className="text-[var(--accent)]" />
                Home healthcare service
              </div>

              <h1 className="mt-6 max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
                {tagline}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="#iv-drip-catalog"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Browse IV drips
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <PhoneCall size={16} />
                  Talk to our team
                </Link>
              </div>

              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">
                    Drip options
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold text-white">
                    {drips.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">
                    Location
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-6 text-white">
                    Home, office or hotel
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">
                    Before treatment
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-6 text-white">
                    Clinical assessment
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Image
                  src={heroImage}
                  alt={title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute -bottom-5 left-4 right-4 rounded-xl border border-[var(--ba-line)] bg-white p-4 shadow-xl sm:left-6 sm:right-6 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                    <ShieldCheck size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      Assessment comes first
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[var(--text-body)]">
                      Treatment is considered only after professional
                      assessment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATALOG */}
      <section
        id="iv-drip-catalog"
        className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-10 lg:py-24"
      >
        <div className="max-w-2xl">
          <SectionLabel>
            {service?.offerings?.eyebrow || "IV drip menu"}
          </SectionLabel>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {service?.offerings?.heading || "All IV drips"}
          </h2>
          <p className="mt-4 leading-7 text-[var(--text-body)]">
            {service?.offerings?.paragraph ||
              "Browse the options below. The final drip, if any, is confirmed by a healthcare professional after your assessment."}
          </p>
        </div>

        <div className="mt-9">
          <DripCatalog drips={drips} bookingHref={bookingHref} />
        </div>
      </section>

      {/* ABOUT + POINTS (API) */}
      <section className="border-y border-[var(--ba-line)] bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16 lg:px-10">
          <div>
            <SectionLabel>
              {service?.intro?.eyebrow || "About this service"}
            </SectionLabel>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {service?.intro?.heading ||
                "Care that begins with understanding your needs"}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-[var(--text-body)]">
              {service?.intro?.paragraph ||
                "IV therapy involves administering fluids or prescribed substances through a vein. Whether it is appropriate depends on your health, your clinical assessment and the healthcare professional’s decision."}
            </p>
            <Link
              href={bookingHref}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:gap-3"
            >
              {ctaLabel}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)]">
            <div className="flex items-center gap-3 border-b border-[var(--ba-line)] bg-white px-5 py-4 sm:px-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <ClipboardCheck size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Care information</h3>
                <p className="mt-1 text-xs text-[var(--text-body)]">
                  Details about this service
                </p>
              </div>
            </div>
            <div className="divide-y divide-[var(--ba-line)]">
              {points.map((point) => (
                <div key={point.title} className="flex gap-3 px-5 py-4 sm:px-6">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                    <Check size={14} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{point.title}</h3>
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

      {/* OUR STANDARD */}
      <section className="bg-[var(--ba-navy-deep)] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              <span className="h-px w-6 bg-[var(--accent)]" />
              Our standard
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              Safety is part of every session
            </h2>
            <p className="mt-4 leading-7 text-white/65">
              What you can expect from the way your drip is planned, prepared
              and delivered.
            </p>
          </div>

          <div className="mt-12 space-y-6">
            {standards.map((item, i) => (
              <article
                key={item.step}
                className="grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] md:grid-cols-2"
              >
                <div
                  className={`relative min-h-[240px] md:min-h-[320px] ${
                    i % 2 === 1 ? "md:order-2" : ""
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={item.eyebrow}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-10">
                  <span className="text-xs font-bold tracking-[0.2em] text-[var(--accent)]">
                    {item.step} · {item.eyebrow.toUpperCase()}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-white/65 sm:text-base">
                    {item.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="text-center">
            <div className="flex justify-center">
              <SectionLabel>Why at home</SectionLabel>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Not your average wellness treatment
            </h2>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white">
            <div className="grid grid-cols-[1fr_5.5rem_5.5rem] border-b border-[var(--ba-line)] bg-[var(--ba-paper)] px-5 py-4 text-xs font-semibold sm:grid-cols-[1fr_8rem_8rem] sm:px-6">
              <span />
              <span className="text-center text-emerald-800">
                SAS Homecares
              </span>
              <span className="text-center text-[var(--text-body)]">
                Clinic visit
              </span>
            </div>
            {comparison.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[1fr_5.5rem_5.5rem] items-center border-b border-[var(--ba-line)] px-5 py-4 last:border-b-0 sm:grid-cols-[1fr_8rem_8rem] sm:px-6"
              >
                <span className="pr-3 text-sm">{row.label}</span>
                <Mark ok={row.us} />
                <Mark ok={row.other} muted />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS (API) */}
      <section className="border-y border-[var(--ba-line)] bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-10">
          <div>
            <SectionLabel>
              {service?.process?.eyebrow || "Appointment process"}
            </SectionLabel>
            <h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {service?.process?.heading || "From request to care"}
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-[var(--text-body)]">
              {service?.process?.paragraph ||
                "Our team will guide you through the appointment request and explain what happens next."}
            </p>

            <div className="mt-7 flex items-start gap-3 border-t border-[var(--ba-line)] pt-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-emerald-800">
                <CalendarDays size={19} />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  Arrange your appointment
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--text-body)]">
                  Choose a drip or tell us your goals, and continue to booking.
                </p>
              </div>
            </div>
          </div>

          <div className="relative space-y-4">
            <div className="absolute bottom-10 left-5 top-10 w-px bg-emerald-200 sm:left-6" />
            {steps.map((step, index) => (
              <div
                key={step.number || index}
                className="relative flex gap-4 rounded-xl border border-[var(--ba-line)] bg-[var(--ba-paper)] p-5 sm:gap-5 sm:p-6"
              >
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-xs font-bold text-emerald-900 sm:h-12 sm:w-12">
                  {String(step.number || index + 1).padStart(2, "0")}
                </div>
                <div className="min-w-0 flex-1 pt-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-800">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.6fr_1.4fr] lg:gap-16 lg:px-10">
          <div>
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Questions? Answers.
            </h2>
            <p className="mt-4 text-sm leading-6 text-[var(--text-body)]">
              Can’t find what you need? Our team is happy to help on WhatsApp.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-[var(--ba-line)] bg-white p-5 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold sm:text-base [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-emerald-800 transition group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-sm leading-6 text-[var(--text-body)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ServiceBookingModal
        serviceId={service?.id || SERVICE_SLUG}
        serviceSlug={SERVICE_SLUG}
        serviceName={title}
        options={bookingOptions}
      />
    </main>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
      <span className="h-px w-6 bg-[var(--accent)]" />
      {children}
    </p>
  );
}

function Mark({ ok, muted = false }: { ok: boolean; muted?: boolean }) {
  return (
    <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full">
      {ok ? (
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full ${
            muted
              ? "bg-slate-100 text-slate-500"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          <Check size={15} />
        </span>
      ) : (
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <X size={15} />
        </span>
      )}
    </span>
  );
}
