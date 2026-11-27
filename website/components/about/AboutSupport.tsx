import Image from "next/image";
import Link from "next/link";

export default function AboutSupport() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-12 lg:grid-cols-2 lg:px-10 lg:py-20">
      <div className="relative order-2 lg:order-1">
        <Image
          src="/images/home-health-care-about-img.webp"
          alt="Doctor available around the clock"
          width={560}
          height={640}
          className="h-[440px] w-full rounded-[24px] object-cover shadow-xl"
        />
      </div>

      <div className="order-1 lg:order-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
          Opening Time
        </p>

        <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl">
          Full support, 24/7
        </h2>

        <p className="mt-6 leading-relaxed text-[var(--text-body)]">
          As a trusted private home healthcare provider in Dubai, we bring a
          wide range of professional services right to your doorstep, day or
          night. Our DHA-certified doctors, nurses, and caregivers are always on
          call, so care is never more than a call away.
        </p>

        <Link
          href="/contact"
          className="focus-ring mt-8 inline-block rounded-full bg-[var(--ba-navy-deep)] px-7 py-3.5 font-semibold text-[var(--text-white)] transition-colors hover:bg-[var(--ba-navy)]"
        >
          Contact Us Now
        </Link>
      </div>
    </section>
  );
}
