import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";

const SERVICES = [
  "Doctor at Home",
  "Nurse at Home",
  "IV Therapy at Home",
  "Lab Test at Home",
  "Physiotherapy at Home",
  "Personalized Home Care",
];

export default function AboutServices() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-12 lg:grid-cols-2 lg:px-10 lg:py-20">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
          We are Sila Al Shifa Home Healthcare
        </p>

        <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl">
          We provide high-quality healthcare services
        </h2>

        <p className="mt-6 leading-relaxed text-[var(--text-body)]">
          As a trusted private home healthcare provider in Dubai, we bring a
          wide range of professional services right to your doorstep. Our team
          of DHA-certified doctors, nurses, and caregivers ensures every patient
          receives safe, reliable, and personalized treatment.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SERVICES.map((item) => (
            <div
              key={item}
              className="group flex items-center gap-3 rounded-2xl border border-[var(--ba-line)] bg-white p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:shadow-lg"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] text-[var(--text-white)] transition-colors duration-300 group-hover:bg-[var(--accent)]">
                <Check size={14} strokeWidth={3} />
              </span>
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {item}
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/book-an-appointment"
          className="focus-ring mt-8 inline-block rounded-full bg-[var(--ba-navy-deep)] px-7 py-3.5 font-semibold text-[var(--text-white)] transition-colors hover:bg-[var(--ba-navy)]"
        >
          Book an Appointment
        </Link>
      </div>

      <div className="relative">
        <Image
          src="https://res.cloudinary.com/xci9qwsr/image/upload/v1790576141/about-page-2.jpg"
          alt="Home healthcare professional with patient"
          width={560}
          height={640}
          className="h-[440px] w-full rounded-[24px] object-cover shadow-xl"
        />
      </div>
    </section>
  );
}
