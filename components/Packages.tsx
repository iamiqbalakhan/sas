"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Clock3, ShieldCheck } from "lucide-react";

const packages = [
  {
    flag: "Most booked",
    category: "General",
    resultsTime: "24–48h",
    title: "Full Body Check-Up",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 21,
    parameters: [
      "Complete Blood Count (CBC) with differential",
      "ESR",
      "Fasting Blood Glucose",
      "HbA1c",
      "Total Cholesterol",
      "HDL & LDL Cholesterol",
      "Triglycerides",
      "SGOT (AST) & SGPT (ALT)",
      "Alkaline Phosphatase",
      "Bilirubin (total & direct)",
      "Total Protein & Albumin",
      "Urea & Creatinine",
    ],
    moreParameters: 9,
  },
  {
    flag: "Most complete",
    category: "General",
    resultsTime: "3–5 days",
    title: "Diamond Advanced Test",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 27,
    parameters: [
      "Everything in the Full Body Check-Up",
      "Free T3 & Free T4",
      "Anti-TPO antibodies",
      "Cortisol (AM)",
      "Total Testosterone",
      "DHEA-S",
      "Insulin (fasting)",
      "hs-CRP",
      "Homocysteine",
      "Magnesium & Phosphorus",
      "Amylase & Lipase",
      "GGT",
    ],
    moreParameters: 15,
  },
  {
    flag: "For him",
    category: "Hormone",
    resultsTime: "3–5 days",
    title: "Male Hormone Panel",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 11,
    parameters: [
      "Total Testosterone",
      "Free Testosterone",
      "SHBG",
      "FSH",
      "LH",
      "Prolactin",
      "Estradiol (E2)",
      "DHEA-S",
      "Cortisol (AM)",
      "TSH",
      "PSA (Total)",
    ],
    moreParameters: 0,
  },
  {
    flag: "For her",
    category: "Hormone",
    resultsTime: "3–5 days",
    title: "Female Hormone Panel",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 12,
    parameters: [
      "FSH",
      "LH",
      "Estradiol (E2)",
      "Progesterone",
      "Prolactin",
      "Total Testosterone",
      "Free Testosterone",
      "SHBG",
      "DHEA-S",
      "AMH (ovarian reserve)",
      "TSH",
      "Free T4",
    ],
    moreParameters: 0,
  },
  {
    flag: "Confidential",
    category: "STD",
    resultsTime: "24–48h",
    title: "STD Test",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 10,
    parameters: [
      "HIV 1 & 2 (Ag/Ab combo)",
      "Hepatitis B (HBsAg)",
      "Hepatitis C (Anti-HCV)",
      "Syphilis (VDRL / RPR)",
      "Syphilis confirmation (TPHA)",
      "Chlamydia trachomatis",
      "Neisseria gonorrhoeae",
      "Trichomonas vaginalis",
      "Mycoplasma / Ureaplasma",
      "Herpes Simplex I & II (IgG)",
    ],
    moreParameters: 0,
  },
  {
    flag: "For women",
    category: "Packages",
    resultsTime: "24–48h",
    title: "Women Wellness Package",
    subtitle:
      "Collected at home by a licensed nurse. Price includes the visit, the draw and the lab.",
    price: null,
    priceLabel: "Price on request",
    parametersCount: 14,
    parameters: [
      "Complete Blood Count",
      "Serum Iron & Ferritin",
      "Fasting Blood Glucose",
      "HbA1c",
      "Full Lipid Profile",
      "Liver Function Test",
      "Kidney Function Test",
      "TSH & Free T4",
      "Vitamin D",
      "Vitamin B12",
      "Calcium",
      "FSH, LH & Estradiol",
    ],
    moreParameters: 2,
  },
];

export default function Packages() {
  return (
    <section
      id="packages"
      className="relative overflow-hidden bg-[var(--ba-paper)] py-20 lg:py-20"
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-[var(--ba-gold)]/10 blur-3xl" />
        <div className="absolute -left-40 bottom-20 h-96 w-96 rounded-full bg-[var(--ba-sage)]/10 blur-3xl" />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(13,29,51,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(13,29,51,.025)_1px,transparent_1px)] bg-[size:70px_70px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mt-6 font-display text-4xl leading-tight text-[var(--text-primary)] md:text-5xl lg:text-6xl">
            Know exactly what's
            <span className="block text-[var(--ba-gold)]">included</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[var(--text-body)]">
            Comprehensive diagnostic packages with transparent testing
            parameters, convenient home collection and professional laboratory
            processing.
          </p>
        </div>

        {/* Trust Strip */}
        <div className="mx-auto mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-3 rounded-full border border-[var(--ba-line)] bg-white px-5 py-3 shadow-sm">
            <ShieldCheck size={18} className="text-[var(--ba-sage)]" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Licensed professionals
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-[var(--ba-line)] bg-white px-5 py-3 shadow-sm">
            <Clock3 size={18} className="text-[var(--ba-gold)]" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Fast laboratory results
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-[var(--ba-line)] bg-white px-5 py-3 shadow-sm">
            <Check size={18} className="text-[var(--ba-sage)]" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Home sample collection
            </span>
          </div>
        </div>

        {/* Package Grid */}
        <div className="mt-16 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg, index) => (
            <article
              key={pkg.title}
              className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] border bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${
                index === 0
                  ? "border-[var(--ba-gold)]/50 shadow-[0_20px_60px_rgba(214,165,76,.10)]"
                  : "border-[var(--ba-line)] hover:border-[var(--ba-gold)]/40"
              }`}
            >
              {/* Top Accent */}
              <div className="h-1 w-full bg-gradient-to-r from-[var(--ba-gold)] via-[var(--ba-gold-light)] to-transparent" />

              {/* Card Header */}
              <div className="p-7 pb-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex rounded-full bg-[var(--ba-gold)]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ba-gold)]">
                    {pkg.flag}
                  </span>

                  <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {pkg.category}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl leading-tight text-[var(--text-primary)] transition-colors duration-300 group-hover:text-[var(--ba-navy-light)]">
                  {pkg.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[var(--text-body)]">
                  {pkg.subtitle}
                </p>

                {/* Price */}
                <div className="mt-6 border-y border-[var(--ba-line)] py-5">
                  <span className="text-sm font-medium text-[var(--text-muted)]">
                    {pkg.priceLabel}
                  </span>
                </div>

                {/* Meta */}
                <div className="mt-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Parameters
                    </p>

                    <p className="mt-1 font-display text-2xl text-[var(--text-primary)]">
                      {pkg.parametersCount}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Results
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[var(--ba-sage)]">
                      {pkg.resultsTime}
                    </p>
                  </div>
                </div>
              </div>

              {/* Parameters */}
              <div className="flex flex-1 flex-col px-7 pb-7">
                <div className="border-t border-[var(--ba-line)] pt-5">
                  <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                    Included tests
                  </p>

                  <ul className="space-y-3">
                    {pkg.parameters.map((parameter) => (
                      <li
                        key={parameter}
                        className="flex items-start gap-3 text-sm leading-5 text-[var(--text-body)]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ba-sage)]/10">
                          <Check
                            size={12}
                            strokeWidth={2.5}
                            className="text-[var(--ba-sage)]"
                          />
                        </span>

                        <span>{parameter}</span>
                      </li>
                    ))}
                  </ul>

                  {pkg.moreParameters > 0 && (
                    <p className="mt-4 pl-8 text-xs font-semibold text-[var(--ba-gold)]">
                      + {pkg.moreParameters} more parameters
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-auto pt-8">
                  <Link
                    href="/book-appointment"
                    className="group/button flex w-full items-center justify-between rounded-full bg-[var(--ba-navy-deep)] px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-[var(--ba-gold)] hover:text-[var(--ba-navy-deep)]"
                  >
                    <span>Book this package</span>

                    <ArrowUpRight
                      size={18}
                      className="transition-transform duration-300 group-hover/button:translate-x-1 group-hover/button:-translate-y-1"
                    />
                  </Link>

                  <p className="mt-4 text-center text-xs text-[var(--text-muted)]">
                    Pay by card or cash at the visit.
                  </p>
                </div>
              </div>

              {/* Hover Glow */}
              <div className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[var(--ba-gold)]/10 blur-3xl" />
                <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[var(--ba-sage)]/10 blur-3xl" />
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20">
          <div className="relative overflow-hidden rounded-[32px] bg-[var(--ba-navy-deep)] px-8 py-12 sm:px-12 sm:py-14">
            {/* Decorative glow */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[var(--accent)]/30 to-transparent blur-3xl" />

            <div className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-gradient-to-tl from-[var(--accent)]/20 to-transparent blur-3xl" />

            {/* Dot pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(255,255,255,.85) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />

            <div className="relative flex flex-col items-center justify-between gap-8 text-center lg:flex-row lg:text-left">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--ba-gold)]">
                  Need help choosing?
                </span>

                <h3 className="mt-3 font-display text-3xl leading-tight text-white md:text-4xl">
                  Not sure which package
                  <span className="block bg-gradient-to-r from-[var(--accent)] to-[#f3d18c] bg-clip-text text-transparent">
                    is right for you?
                  </span>
                </h3>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 md:text-base">
                  Speak with our healthcare team and we'll help you choose the
                  most appropriate diagnostic package for your needs.
                </p>
              </div>

              <Link
                href="/contact"
                className="focus-ring inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[#f3d18c] px-7 py-4 text-sm font-semibold text-[var(--ba-navy-deep)] shadow-[0_10px_35px_rgba(214,165,76,.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(214,165,76,.4)]"
              >
                Talk to Our Team
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Price Note */}
        <p className="mt-8 text-center text-sm text-[var(--text-muted)]">
          Prices are confirmed when you book — message us and we'll quote you
          before the nurse is dispatched.
        </p>
      </div>
    </section>
  );
}
