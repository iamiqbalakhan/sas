import Image from "next/image";

export default function AboutHero() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16 text-center lg:px-10 lg:py-24">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
        About Us
      </p>

      <h1 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
        Our mission is simple: high-quality, affordable, compassionate care — at
        home.
      </h1>

      <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-[var(--text-body)]">
        At Sila Al Shifa Home Healthcare, we bring qualified medical
        professionals to your door, so you get the care you need without the
        stress of a hospital visit.
      </p>

      <div className="relative mt-10">
        <Image
          src="https://res.cloudinary.com/xci9qwsr/image/upload/v1790576102/about-page.jpg"
          alt="Sila Al Shifa Home Healthcare team"
          width={1200}
          height={640}
          className="h-[320px] w-full rounded-[24px] object-cover shadow-xl sm:h-[420px]"
          priority
        />
      </div>
    </section>
  );
}
