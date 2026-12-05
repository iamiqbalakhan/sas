import Image from "next/image";

export default function BlogsHero() {
  return (
    <section className="relative overflow-hidden">
      <Image
        src="/images/image 3.webp"
        alt=""
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-[var(--ba-navy-deep)]/70" />

      <div className="relative mx-auto max-w-4xl px-6 py-24 text-center lg:px-10 lg:py-32">
        <h1 className="font-display text-4xl text-[var(--accent)] sm:text-5xl">
          Our Blogs
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[var(--text-white)]/90">
          Expert Guidance, Practical Tips, and Heartfelt Advice for Dubai
          Families.
        </p>
      </div>
    </section>
  );
}