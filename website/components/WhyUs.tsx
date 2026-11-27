import {
  Stethoscope,
  Timer,
  CalendarClock,
  MapPin,
  HeartPulse,
  Wallet,
  ShieldCheck,
  ChevronDown,
  PhoneCall,
} from "lucide-react";
import GroworaLeadModal from "@/components/GroworaLeadModal";

const points = [
  {
    icon: Stethoscope,
    title: "DHA-Licensed Professionals",
    detail:
      "Our healthcare professionals are licensed and trained to provide care in the comfort of your home.",
  },
  {
    icon: Timer,
    title: "Prompt Home Visits",
    detail:
      "Our team coordinates home visits across Dubai to make accessing care more convenient.",
  },
  {
    icon: CalendarClock,
    title: "Care Around the Clock",
    detail: "Reach out to our team whenever you need assistance, day or night.",
  },
  {
    icon: MapPin,
    title: "Care Where You Need It",
    detail:
      "Arrange healthcare visits at your home, office, or hotel across Dubai.",
  },
  {
    icon: HeartPulse,
    title: "Recovery & Nursing Support",
    detail:
      "Get support with recovery, wound care, mobility, and ongoing nursing needs.",
  },
  {
    icon: Wallet,
    title: "Clear, Upfront Pricing",
    detail:
      "Understand the service charges before confirming your appointment.",
  },
];

const stats = [
  { value: "1,000+", label: "Patients served" },
  { value: "24/7", label: "Availability" },
  { value: "Dubai", label: "Home visits" },
  { value: "DHA", label: "Licensed care" },
];

export default function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-[#f8f7f3] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
      <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[var(--accent)]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[var(--ba-navy-deep)]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Centered heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)] sm:text-sm">
            <span className="h-px w-5 bg-[var(--accent)]" />
            Why SAS Homecares
            <span className="h-px w-5 bg-[var(--accent)]" />
          </p>

          <h2 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight text-[var(--ba-navy-deep)] sm:text-3xl lg:text-4xl">
            Your partner in home healthcare.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:mt-4 sm:text-base sm:leading-7">
            Compassionate, professional care designed around your comfort —
            delivered by healthcare professionals at home.
          </p>
        </div>

        {/* Feature cards */}
        <div className="mt-7 grid gap-3 sm:mt-9 sm:grid-cols-2 sm:gap-4 lg:mt-10 lg:grid-cols-3">
          {points.map(({ icon: Icon, title, detail }) => (
            <details
              key={title}
              className="group rounded-2xl border border-[var(--ba-navy-deep)]/10 bg-white/90 shadow-[0_4px_18px_rgba(11,27,51,0.04)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:shadow-[0_10px_28px_rgba(11,27,51,0.08)] open:border-[var(--accent)]/50"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 sm:p-4 [&::-webkit-details-marker]:hidden">
                {/* Icon stays on the left */}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-navy-deep)] text-[var(--ba-gold)] transition-colors duration-300 group-open:bg-[var(--ba-gold)] group-open:text-[var(--ba-navy-deep)] sm:h-11 sm:w-11">
                  <Icon size={19} strokeWidth={1.9} />
                </span>

                {/* Text centered in remaining space */}
                <span className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
                  <span className="text-[13px] font-semibold leading-5 text-[var(--ba-navy-deep)] sm:text-sm">
                    {title}
                  </span>
                </span>

                <ChevronDown
                  size={15}
                  className="shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-180"
                />
              </summary>

              <p className="px-4 pb-4 pl-[4.25rem] text-xs leading-5 text-slate-600 sm:pl-[4.5rem] sm:text-sm sm:leading-6">
                {detail}
              </p>
            </details>
          ))}
        </div>

        {/* Compact stats strip */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--ba-navy-deep)]/10 bg-white p-2 sm:mt-8 sm:grid-cols-4 sm:gap-0 sm:p-3">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex flex-col items-center justify-center px-2 py-3 text-center sm:py-2 ${
                index < stats.length - 1
                  ? "sm:border-r sm:border-[var(--ba-navy-deep)]/10"
                  : ""
              }`}
            >
              <p className="font-display text-lg font-semibold leading-tight text-[var(--ba-navy-deep)] sm:text-xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[10px] leading-tight text-slate-500 sm:text-xs">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        {/* CTA */}
        <div className="mt-6 flex flex-col items-center gap-2 text-center sm:mt-8 sm:flex-row sm:justify-center sm:gap-4">
          <GroworaLeadModal />

          <p className="text-xs text-slate-500 sm:text-sm">
            Have questions? We’re here to help.
          </p>
        </div>
      </div>
    </section>
  );
}
