"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  CheckCircle2,
  Building2,
  UsersRound,
  LockKeyhole,
  TestTube2,
  Package,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import GoogleRating, { type RatingInfo } from "@/components/leads/GoogleRating";
import homepageService, {
  type HomepageData,
} from "@/services/homepage.service";

const defaultSlides: any[] = [
  {
    image:
      "/images/legacy/banner.webp",
    title: "",
    highlight: "",
    description: "",
  },
  {
    image:
      "/images/legacy/banner.webp",
    title: "",
    highlight: "At Your Home",
    description: "",
  },
  {
    image:
      "/images/legacy/banner.webp",
    title: "Trusted Healthcare",
    highlight: "For Every Family",
    description: "",
  },
];

const defaultCards = [
  {
    title: "Health Packages",
    description:
      "Explore comprehensive health check-up packages designed to help you understand your health with convenient home collection.",
    link: "/packages",
    linkLabel: "Explore Packages",
    icon: "package",
    variant: "primary" as const,
  },
  {
    title: "Lab Tests",
    description:
      "Choose individual lab tests and create your own test package based on what you need.",
    link: "/create-your-own-test",
    linkLabel: "Explore Lab Tests",
    icon: "test-tube",
    variant: "secondary" as const,
  },
];

const defaultTrustItems = [
  { title: "DHA", subtitle: "Licensed", icon: "dha" },
  { title: "ISO 27001", subtitle: "Certified", icon: "iso" },
  { title: "SOC 2", subtitle: "Type II", icon: "soc" },
  { title: "GDPR", subtitle: "Compliant", icon: "gdpr" },
  { title: "2+ Years", subtitle: "of Service", icon: "building" },
  { title: "50,000+", subtitle: "Customers", icon: "users" },
];

function getTrustIcon(icon?: string) {
  switch (icon?.toLowerCase()) {
    case "dha":
    case "asterisk":
      return <DhaLogo />;

    case "iso":
    case "iso-27001":
      return <IsoLogo />;

    case "soc":
    case "soc-2":
    case "soc2":
      return <SocLogo />;

    case "gdpr":
    case "lock":
      return <GdprLogo />;

    case "shield-check":
      return <CheckCircle2 className="h-5 w-5" />;

    case "building":
      return <Building2 className="h-5 w-5" strokeWidth={1.9} />;

    case "users":
      return <UsersRound className="h-5 w-5" strokeWidth={1.9} />;

    default:
      return <CheckCircle2 className="h-5 w-5" />;
  }
}
function getCardIcon(icon?: string) {
  switch (icon?.toLowerCase()) {
    case "test-tube":
    case "testtube":
    case "test_tube":
      return <TestTube2 className="h-5 w-5 text-[var(--accent)]" />;
    case "package":
    default:
      return <Package className="h-5 w-5 text-[var(--ba-navy-deep)]" />;
  }
}

export default function HeroSection({
  initialData = null,
  rating = null,
}: {
  rating?: RatingInfo | null;
  // Homepage content fetched on the server, so the hero (and its image, the
  // LCP element) is in the first HTML instead of appearing after a client fetch.
  initialData?: HomepageData | null;
}) {
  const [homepage, setHomepage] = useState<HomepageData | null>(initialData);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (initialData) return;
    let mounted = true;

    homepageService
      .getHomepage()
      .then((response) => {
        if (mounted && response.success && response.data) {
          setHomepage(response.data);
        }
      })
      .catch((error) => {
        console.error("Failed to load homepage content:", error);
      });

    return () => {
      mounted = false;
    };
  }, [initialData]);

  const hasApiHero = Boolean(
    homepage?.heroHeading ||
    homepage?.heroHighlight ||
    homepage?.heroDescription ||
    homepage?.heroImage,
  );

  const slides = hasApiHero
    ? [
        {
          image: homepage?.heroImage || defaultSlides[0].image,
          title: homepage?.heroHeading || defaultSlides[0].title,
          highlight: homepage?.heroHighlight || defaultSlides[0].highlight,
          description:
            homepage?.heroDescription || defaultSlides[0].description,
        },
      ]
    : defaultSlides;

  const apiFeatureCards = (homepage?.featureCards ?? [])
    .filter((card) => card.isActive)
    .map((card, index) => ({
      title: card.title || defaultCards[index]?.title || "",
      description: card.description || defaultCards[index]?.description || "",
      link: card.link || defaultCards[index]?.link || "#",
      linkLabel: card.linkText || defaultCards[index]?.linkLabel || "",
      icon: card.icon || defaultCards[index]?.icon || "package",
      variant:
        card.theme === "dark" ? ("primary" as const) : ("secondary" as const),
    }));

  const featureCards =
    apiFeatureCards.length > 0 ? apiFeatureCards : defaultCards;

  const apiTrustItems = (homepage?.badges ?? [])
    .filter((badge) => badge.isActive)
    .map((badge) => ({
      title: badge.title,
      subtitle: badge.subtitle,
      icon: badge.icon,
    }));

  const trustItems =
    apiTrustItems.length > 0 ? apiTrustItems : defaultTrustItems;

  const apiTrustPoints = (homepage?.trustPoints ?? [])
    .filter((point) => point.isActive)
    .map((point) => point.text)
    .filter(Boolean);

  const features =
    apiTrustPoints.length > 0
      ? apiTrustPoints
      : [
          "DHA Licensed healthcare professionals",
          "Fast home visits across Dubai",
          "Available 24×7 for your family",
        ];

  useEffect(() => {
    setActiveSlide(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % slides.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const slide = slides[activeSlide] ?? slides[0];
  const primaryCta = {
    label: homepage?.appointmentText || "Book an Appointment",
    link: homepage?.appointmentLink || "/book-appointment",
  };
  const whatsappNumber = homepage?.whatsappNumber || "971547306263";
  const whatsappText = homepage?.whatsappText || "WhatsApp";

  return (
    <section className="bg-[#f8f7f3] py-5 lg:py-6">
      <div className="mx-auto max-w-[1450px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="relative min-h-[590px] overflow-hidden rounded-sm lg:min-h-[600px]">
            <div className="absolute inset-0">
              {slides.map((item, index) => (
                <div
                  key={`${item.image}-${index}`}
                  className={`absolute inset-0 transition-opacity duration-1000 ${
                    activeSlide === index ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1024px) 100vw, min(1100px, 75vw)"
                    className="object-cover object-center"
                  />
                </div>
              ))}
            </div>

            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.99) 14%, rgba(255,255,255,0.96) 27%, rgba(255,255,255,0.84) 39%, rgba(255,255,255,0.52) 52%, rgba(255,255,255,0.18) 66%, rgba(255,255,255,0) 82%)`,
              }}
            />

            <div
              className="absolute inset-0 opacity-[0.025]"
              style={{
                backgroundImage: `linear-gradient(to right, #0b1b33 1px, transparent 1px), linear-gradient(to bottom, #0b1b33 1px, transparent 1px)`,
                backgroundSize: "64px 64px",
              }}
            />

            <div className="relative z-10 flex min-h-[590px] items-center px-7 py-8 sm:px-10 lg:min-h-[600px] lg:px-12 xl:px-14">
              <div className="max-w-[500px]">
                <h1 className="text-[40px] font-bold leading-[1] tracking-[-0.04em] text-[var(--ba-navy-deep)] sm:text-[46px] lg:text-[50px]">
                  {slide.title}
                  <br />
                  <span className="text-[var(--accent)]">
                    {slide.highlight}
                  </span>
                </h1>

                <p className="mt-4 max-w-[440px] text-[14px] leading-6 text-slate-600">
                  {slide.description}
                </p>

                <ul className="mt-5 space-y-3">
                  {features.map((feature, index) => (
                    <li
                      key={`${feature}-${index}`}
                      className="flex items-center gap-3"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </span>
                      <span className="text-[14px] text-[var(--ba-navy-deep)]">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={primaryCta.link}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-6 text-sm font-bold text-[var(--ba-navy-deep)] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    {primaryCta.label}
                  </Link>

                  <Link
                    href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-7 text-[15px] font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#20bd5a] hover:shadow-lg"
                  >
                    <FaWhatsapp className="text-[22px] text-white" />
                    {whatsappText}
                  </Link>
                </div>
                {rating && <GoogleRating rating={rating} className="mt-4" />}
              </div>
            </div>
          </div>

          <aside className="grid gap-4 lg:grid-rows-2">
            {featureCards.slice(0, 2).map((card, index) => {
              const primary =
                card.variant === "primary" || (!card.variant && index === 0);

              return (
                <Link
                  key={`${card.title}-${index}`}
                  href={card.link || "#"}
                  className={`group flex min-h-[288px] flex-col justify-between rounded-2xl p-7 shadow-lg transition hover:-translate-y-1 lg:min-h-0 ${
                    primary
                      ? "bg-[var(--ba-navy-deep)]"
                      : "border border-gray-200 bg-white"
                  }`}
                >
                  <div>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        primary ? "bg-[var(--accent)]" : "bg-[var(--accent)]/10"
                      }`}
                    >
                      {getCardIcon(card.icon)}
                    </div>

                    <h2
                      className={`mt-6 text-[22px] font-bold ${
                        primary ? "text-white" : "text-[var(--ba-navy-deep)]"
                      }`}
                    >
                      {card.title}
                    </h2>

                    <p
                      className={`mt-3 text-[13px] leading-6 ${
                        primary ? "text-white/65" : "text-gray-600"
                      }`}
                    >
                      {card.description}
                    </p>
                  </div>

                  <div
                    className={`flex items-center gap-2 text-[13px] font-bold ${
                      primary
                        ? "text-[var(--accent)]"
                        : "text-[var(--ba-navy-deep)]"
                    }`}
                  >
                    {card.linkLabel}
                    <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </aside>
        </div>

        <div className="mt-4 overflow-hidden rounded-sm px-3 py-2.5 sm:px-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
            {trustItems.map((item, index) => (
              <TrustItem
                key={`${item.title}-${index}`}
                icon={getTrustIcon(item.icon)}
                title={item.title}
                subtitle={item.subtitle}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustItem({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex h-[70px] items-center gap-3 rounded-full border border-[var(--ba-gold)] bg-white px-4 shadow-[0_4px_14px_rgba(11,27,51,0.06)]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ba-gold)]/10">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="whitespace-nowrap text-[14px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--ba-navy-deep)]">
            {title}
          </p>
          <p className="mt-0.5 whitespace-nowrap text-[11px] font-medium leading-tight text-[var(--ba-navy-deep)]/70">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

function DhaLogo() {
  return (
    <div className="relative flex h-9 w-9 items-center justify-center">
      <div className="absolute h-[6px] w-8 rotate-[28deg] rounded-full bg-[var(--ba-gold)]" />
      <div className="absolute h-[6px] w-8 -rotate-[28deg] rounded-full bg-[var(--ba-gold)]" />
      <div className="absolute h-9 w-[6px] rotate-[28deg] rounded-full bg-[var(--ba-gold)]" />
      <div className="absolute h-9 w-[6px] -rotate-[28deg] rounded-full bg-[var(--ba-gold)]" />
      <div className="absolute h-2.5 w-2.5 rounded-full bg-white" />
    </div>
  );
}

function IsoLogo() {
  return (
    <div className="relative flex h-10 w-10 items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-[var(--ba-gold)]" />
      <div className="absolute h-7 w-9 rounded-[50%] border border-[var(--ba-gold)]" />
      <div className="absolute h-10 w-5 rounded-[50%] border border-[var(--ba-gold)]" />

      <div className="relative z-10 bg-white px-0.5 text-center">
        <div className="text-[17px] font-black leading-none tracking-[-0.08em] text-[var(--ba-gold)]">
          ISO
        </div>
      </div>
    </div>
  );
}

function SocLogo() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ba-gold)]">
      <div className="flex h-8 w-8 flex-col items-center justify-center rounded-full border border-[var(--ba-navy-deep)]/30 text-center text-[var(--ba-navy-deep)]">
        <span className="text-[5px] font-bold leading-none">AICPA</span>
        <span className="mt-0.5 text-[12px] font-black leading-none">SOC</span>
        <span className="mt-0.5 text-[4px] font-bold leading-none">
          SERVICE
        </span>
      </div>
    </div>
  );
}

function GdprLogo() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ba-gold)]">
      <div className="flex h-8 w-8 flex-col items-center justify-center rounded-full border border-[var(--ba-navy-deep)]/30 text-[var(--ba-navy-deep)]">
        <LockKeyhole className="h-3 w-3" strokeWidth={2.5} />
        <span className="mt-0.5 text-[6px] font-black leading-none">GDPR</span>
      </div>
    </div>
  );
}
