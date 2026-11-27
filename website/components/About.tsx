import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";

export default function About() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-12 lg:grid-cols-2 lg:px-10 lg:py-20">
      <div className="relative">
        <Image
          src="https://sashomecares.com/wp-content/uploads/2026/06/nurse-at-home-img.jpg"
          alt="Nurse attending to a patient at home"
          width={560}
          height={640}
          className="h-[440px] w-full rounded-[24px] object-cover shadow-xl"
        />
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
          About Us
        </p>

        <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl">
          Premium home healthcare, built for Dubai.
        </h2>

        <p className="mt-6 leading-relaxed text-[var(--text-body)]">
          SAS Homecares brings a qualified doctor to your home in as little as
          30 minutes. Whether you're at your residence, workplace, or need a
          doctor at your hotel, our DHA-licensed professionals are available
          around the clock.
        </p>

        <ul className="mt-8 space-y-4">
          {[
            "Patient-first approach in every visit",
            "Led by certified doctors & clinical experts",
            "DHA-licensed nurses and physicians only",
          ].map((item) => (
            <li
              key={item}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--ba-line)] bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:shadow-lg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] text-[var(--text-white)] transition-colors duration-300 group-hover:bg-[var(--accent)]">
                <Check size={18} strokeWidth={3} />
              </span>

              <span className="text-base font-medium text-[var(--text-primary)]">
                {item}
              </span>
            </li>
          ))}
        </ul>

        <Link
          href="/about"
          className="focus-ring mt-8 inline-block rounded-full bg-[var(--ba-navy-deep)] px-7 py-3.5 font-semibold text-[var(--text-white)] transition-colors hover:bg-[var(--ba-navy)]"
        >
          About Us
        </Link>
      </div>
    </section>
  );
}
