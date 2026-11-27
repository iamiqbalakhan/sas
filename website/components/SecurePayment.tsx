import Image from "next/image";
import {
  ArrowUpRight,
  ShieldCheck,
  Zap,
  BadgePercent,
  Lock,
} from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: Zap,
    label: "Instant Approval",
  },
  {
    icon: BadgePercent,
    label: "0% Interest",
  },
  {
    icon: Lock,
    label: "100% Secure",
  },
];

const PAYMENT_LOGOS = [
  {
    src: "/images/tabby-logo.svg",
    alt: "Tabby",
  },
  {
    src: "/images/tamara.webp",
    alt: "Tamara",
  },
];

export default function SecurePayment() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
      <div className="group relative w-full overflow-hidden rounded-[24px] border border-[var(--ba-gold)]/20 bg-[var(--ba-navy-deep)] p-5 shadow-[0_12px_40px_rgba(11,27,51,0.14)] sm:p-6 lg:px-7 lg:py-5">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--ba-gold)]/10 blur-3xl transition-transform duration-700 group-hover:scale-125" />

        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-40 w-40 rounded-full bg-white/[0.025] blur-3xl" />

        <div className="pointer-events-none absolute right-5 top-0 hidden h-full w-px bg-white/[0.04] lg:block" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-7">
          {/* Payment Heading */}
          <div className="flex w-full items-center justify-center gap-3 lg:w-auto lg:shrink-0 lg:justify-start">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--ba-gold)] text-[var(--ba-navy-deep)] shadow-[0_6px_20px_rgba(214,165,76,0.22)]">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />

              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#25D366] ring-2 ring-[var(--ba-navy-deep)]" />
            </div>

            <div className="text-left">
              <div className="flex items-center gap-2">
                <p className="text-sm font-extrabold tracking-tight text-white">
                  Pay your way
                </p>

                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[var(--ba-gold)]">
                  Secure
                </span>
              </div>

              <p className="mt-0.5 text-[11px] text-white/50">
                Flexible payment options
              </p>
            </div>
          </div>

          {/* Payment Providers */}
          <div className="flex w-full flex-col items-center justify-center gap-3 lg:w-auto lg:flex-row lg:gap-4">
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/35">
              Powered by
            </span>

            <div className="flex items-center justify-center gap-5">
              {PAYMENT_LOGOS.map((logo) => (
                <div
                  key={logo.alt}
                  className="flex h-9 items-center justify-center"
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={110}
                    height={32}
                    className="h-7 w-auto max-w-[110px] object-contain"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Trust Pills */}
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center lg:w-auto lg:justify-end">
            {TRUST_ITEMS.map(({ icon: Icon, label }, index) => (
              <div
                key={label}
                className={`flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 text-[10px] font-semibold text-white/75 backdrop-blur-sm transition-all duration-300 hover:border-[var(--ba-gold)]/40 hover:bg-[var(--ba-gold)]/10 hover:text-white sm:h-9 sm:px-3.5 sm:text-[11px] ${
                  index === 2
                    ? "col-span-2 mx-auto w-[calc(50%-4px)] sm:col-span-1 sm:mx-0 sm:w-auto"
                    : ""
                }`}
              >
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--ba-gold)]"
                  strokeWidth={2.3}
                />

                <span className="whitespace-nowrap">{label}</span>
              </div>
            ))}
          </div>

          {/* Arrow */}
          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--ba-gold)]/30 bg-[var(--ba-gold)]/10 text-[var(--ba-gold)] transition-transform duration-300 group-hover:rotate-45 lg:flex">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </section>
  );
}
