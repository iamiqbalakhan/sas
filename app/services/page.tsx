"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

import servicesService, { Service } from "@/services/services.service";

const WHATSAPP_NUMBER = "971547306263";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await servicesService.getPublicServices({ limit: 50 });
        setServices(data);
      } catch (error) {
        console.error("Failed to load services:", error);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  return (
    <main className="min-h-screen bg-[var(--ba-paper)]">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {/* Page heading */}
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              SAS Homecares · Dubai
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--ba-navy-deep)] sm:text-3xl">
              Home Healthcare Services
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Professional healthcare services delivered at your home. Choose a
              service to view details or enquire with our team.
            </p>
          </div>

          <Link
            href="/book-appointment"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--ba-navy)]"
          >
            Book an Appointment
          </Link>
        </div>

        {/* Services */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="h-40 animate-pulse bg-slate-100" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center">
            <Stethoscope className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-base font-semibold text-[var(--ba-navy-deep)]">
              No services available
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Contact our team for service information.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ba-navy-deep)] hover:text-[var(--accent)]"
            >
              <FaWhatsapp className="h-4 w-4 text-[#25D366]" />
              Enquire on WhatsApp
            </a>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-200 hover:border-[var(--ba-gold)]/60 hover:shadow-[0_8px_24px_rgba(8,22,39,0.07)]"
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="block"
                  aria-label={`View ${service.title} details`}
                >
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    {service.heroImage ? (
                      <Image
                        src={service.heroImage}
                        alt={service.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[var(--ba-navy-deep)]/5">
                        <Stethoscope className="h-10 w-10 text-[var(--ba-navy-deep)]/40" />
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h2 className="text-base font-semibold leading-6 text-[var(--ba-navy-deep)] transition group-hover:text-[var(--accent)]">
                      {service.navLabel || service.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
                      {service.tagline}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ba-navy-deep)]">
                      View service
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>

                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                  <span className="text-xs text-slate-500">
                    Home healthcare · Dubai
                  </span>

                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hello, I would like to enquire about ${service.title}.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Enquire about ${service.title} on WhatsApp`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#25D366] transition hover:bg-green-50"
                  >
                    <FaWhatsapp className="h-5 w-5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
