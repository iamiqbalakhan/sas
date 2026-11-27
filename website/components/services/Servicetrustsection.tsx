import Link from "next/link";
import {
  PhoneCall,
  ShieldCheck,
  Clock3,
  Users2,
  BadgeCheck,
  Star,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

const trustStats = [
  {
    icon: ShieldCheck,
    label: "DHA Licensed",
    detail: "Every clinician verified & background checked",
  },
  {
    icon: Clock3,
    label: "30 Minute Response",
    detail: "Fast dispatch anywhere in Dubai",
  },
  {
    icon: Users2,
    label: "1,200+ Families",
    detail: "Ongoing home care relationships",
  },
  {
    icon: BadgeCheck,
    label: "24×7 Availability",
    detail: "Emergency & scheduled visits, any hour",
  },
];

export default function ServiceTrustSection({
  ctaHref,
  ctaLabel,
}: {
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[var(--ba-navy-deep)] py-16 lg:py-20">
      {/* ambient glows, echoing the hero's gold light without repeating it verbatim */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-[22rem] w-[22rem] rounded-full bg-[var(--accent)]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-0 h-[18rem] w-[18rem] rounded-full bg-[var(--accent)]/5 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:64px_64px] opacity-20"
      />

      <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
        {/* eyebrow: the same social proof used in the hero, so trust travels with the visitor */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-xl">
            <FcGoogle className="text-base" />
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3 w-3 fill-[var(--accent)] text-[var(--accent)]"
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-white">
                4.9 Google Rating
              </span>
              <span className="text-xs text-white/60">(60+ Reviews)</span>
            </div>
          </div>

          <h2 className="max-w-2xl font-display text-2xl leading-tight tracking-tight text-[var(--text-white)] sm:text-3xl">
            Care backed by licensing, not just promises
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-white-muted)] sm:text-base">
            The same standards families rely on across every visit — verified,
            timed and available around the clock.
          </p>
        </div>

        {/* trust stat grid */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustStats.map(({ icon: Icon, label, detail }) => (
            <div
              key={label}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:bg-white/[0.09]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 transition-colors duration-300 group-hover:bg-[var(--accent)]/25">
                <Icon className="h-5 w-5 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{label}</p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA, anchored back to booking so trust converts on the page it's built */}
        <div className="mt-10 flex justify-center">
          <Link
            href={ctaHref}
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
          >
            <PhoneCall size={16} />
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
