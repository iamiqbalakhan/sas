"use client";

import { Phone, MessageCircle, Clock, ShieldCheck } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaWhatsapp } from "react-icons/fa6";

export default function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-10 lg:pb-32">
      <div className="relative overflow-hidden rounded-card bg-[var(--ba-navy-deep)] px-8 py-16 text-center sm:px-16 sm:py-20">
        {/* Decorative glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[var(--accent)]/30 to-transparent blur-3xl" />

        <div className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-gradient-to-tl from-[var(--accent)]/20 to-transparent blur-3xl" />

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,.85) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>

            <span className="text-xs font-semibold tracking-wide text-[var(--text-white-muted)]">
              Available now &middot; 24/7
            </span>
          </div>

          <h2 className="mx-auto max-w-2xl font-display text-3xl leading-tight text-[var(--text-white)] sm:text-5xl">
            Care is{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-[#f3d18c] bg-clip-text text-transparent">
              30 minutes
            </span>{" "}
            away, day or night.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-base text-[var(--text-white-muted)] sm:text-lg">
            Call or message us now and a DHA-licensed professional will be on
            their way to you.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="tel:+971547306263"
              className="focus-ring group relative flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[var(--accent)] to-[#f3d18c] px-8 py-4 font-semibold text-[var(--ba-navy-deep)] shadow-[0_10px_35px_rgba(214,165,76,.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(214,165,76,.45)]"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <Phone size={18} strokeWidth={2.5} className="relative z-10" />

              <span className="relative z-10">+971 54 730 6263</span>
            </a>

            <a
              href="https://wa.link/ki5w7r"
              className="focus-ring flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-8 py-4 font-semibold text-[var(--text-white)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/10"
            >
              <FaWhatsapp className="h-5 w-5 text-[#25D366]" />
              WhatsApp Us
            </a>
          </div>

          {/* Trust strip */}
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-xs text-[var(--text-white-muted)]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[var(--accent)]" />
              DHA-licensed professionals
            </div>

            <div className="flex items-center gap-1.5">
              <Clock size={14} className="text-[var(--accent)]" />
              30-minute average response
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
