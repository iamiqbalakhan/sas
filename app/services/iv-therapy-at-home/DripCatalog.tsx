"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Droplets,
  Dumbbell,
  Leaf,
  ShieldCheck,
  Sparkles,
  Wine,
  Zap,
} from "lucide-react";

import {
  categories,
  IMAGES,
  type Drip,
  type DripCategory,
} from "./iv-drips.data";
import ServiceBookingTrigger from "@/components/services/ServiceBookingTrigger";

const categoryIcons: Record<DripCategory, typeof Droplets> = {
  Hydration: Droplets,
  "Immune Support": ShieldCheck,
  "Skin & Beauty": Sparkles,
  Recovery: Wine,
  "Energy & Wellness": Zap,
  Fitness: Dumbbell,
};

export default function DripCatalog({
  drips,
}: {
  drips: Drip[];
  bookingHref: string;
}) {
  const [active, setActive] = useState<"All" | DripCategory>("All");

  const visible = useMemo(
    () =>
      active === "All"
        ? drips
        : drips.filter((drip) => drip.category === active),
    [active, drips],
  );

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter IV drips"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {(["All", ...categories] as const).map((category) => {
          const selected = active === category;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(category)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                selected
                  ? "border-[var(--ba-navy-deep)] bg-[var(--ba-navy-deep)] text-white"
                  : "border-[var(--ba-line)] bg-white text-[var(--text-body)] hover:border-emerald-700 hover:text-emerald-800"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((drip) => {
          const Icon = categoryIcons[drip.category];

          return (
            <article
              key={drip.slug}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_16px_40px_rgba(11,27,51,0.09)]"
            >
              <div className="relative aspect-[5/3] w-full overflow-hidden bg-[var(--ba-navy-deep)]">
                <Image
                  src={drip.image || IMAGES.categories[drip.category]}
                  alt={drip.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-contain transition duration-500 group-hover:scale-[1.03]"
                />

                <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-emerald-900 shadow-sm backdrop-blur-sm">
                  <Icon size={13} />
                  {drip.category}
                </span>

                {drip.tag && (
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ba-navy-deep)] shadow-sm">
                    {drip.tag}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  {drip.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-6 text-[var(--text-body)]">
                  {drip.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--ba-line)] pt-4">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {drip.price ?? "Confirmed after assessment"}
                  </span>

                  <ServiceBookingTrigger
                    optionSlug={drip.slug}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--ba-navy-deep)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
                  >
                    Request
                    <ArrowRight size={15} />
                  </ServiceBookingTrigger>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {visible.length === 0 && (
        <p className="mt-8 flex items-center gap-2 text-sm text-[var(--text-body)]">
          <Leaf size={16} />
          No drips in this category yet.
        </p>
      )}
    </div>
  );
}
