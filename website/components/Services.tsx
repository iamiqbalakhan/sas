import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

import servicesService, { Service } from "@/services/services.service";

export default async function Services() {
  let services: Service[] = [];

  try {
    services = await servicesService.getPublicServices({
      limit: 50,
    });
  } catch {
    services = [];
  }

  return (
    <section className="relative overflow-hidden bg-[var(--accent)]/10 pt-8 pb-10 lg:pt-8 lg:pb-12">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:70px_70px] opacity-20" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* Existing Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex rounded-full border border-[var(--ba-gold)]/30 bg-[var(--ba-gold)]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--ba-gold)]">
            Our Services
          </span>
        </div>

        {/* Services */}
        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <ServiceCard key={service?.id} service={service} />
          ))}
        </div>

        {/* Existing Bottom Section */}
        <div className="mt-20">
          <div className="relative overflow-hidden rounded-[32px] border border-[var(--ba-gold)]/20 bg-white/[0.04] backdrop-blur-xl">
            <div
              className="absolute inset-0"
              style={{
                background: `
                  radial-gradient(
                    circle at top right,
                    rgba(214,165,76,.08),
                    transparent 28%
                  ),
                  radial-gradient(
                    circle at bottom left,
                    rgba(255,255,255,.03),
                    transparent 35%
                  ),
                  linear-gradient(
                    180deg,
                    #081627 0%,
                    #0D1D33 40%,
                    #081627 100%
                  )
                `,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--ba-navy-deep)]/10 bg-white shadow-[0_8px_30px_rgba(11,27,51,0.08)] transition-all duration-500 hover:-translate-y-2 hover:border-[var(--ba-gold)]/60 hover:shadow-[0_18px_40px_rgba(11,27,51,0.14)]">
      {/* Service Image */}
      <Link
        href={`/services/${service?.slug}`}
        className="relative block h-52 overflow-hidden"
      >
        {service?.heroImage ? (
          <Image
            src={service.heroImage}
            alt={service?.title || "Healthcare service"}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[var(--ba-navy-deep)]">
            <span className="text-sm font-medium text-white/60">
              SAS Homecares
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ba-navy-deep)]/50 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 h-1 w-0 bg-[var(--ba-gold)] transition-all duration-500 group-hover:w-full" />
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <Link
          href={`/services/${service?.slug}`}
          className="font-display text-xl leading-7 text-[var(--ba-navy-deep)] transition-colors duration-300 hover:text-[var(--ba-gold)]"
        >
          {service?.title}
        </Link>

        {/* Actions */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Link
            href={`/services/${service?.slug}`}
            className="group/explore inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--ba-navy-deep)] px-5 text-xs font-bold text-white transition-all duration-300 hover:bg-[var(--ba-gold)] hover:text-[var(--ba-navy-deep)]"
          >
            Explore
            <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/explore:translate-x-1" />
          </Link>

          <a
            href="https://wa.me/971547306263"
            data-wa-service={service?.title}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contact about ${service?.title} on WhatsApp`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-all duration-300 hover:scale-105 hover:bg-[#20bd5a]"
          >
            <FaWhatsapp className="text-xl" />
          </a>
        </div>
      </div>
    </div>
  );
}
