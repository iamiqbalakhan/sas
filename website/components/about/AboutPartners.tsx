import Image from "next/image";

const LOGOS = [
  "https://sashomecares.com/wp-content/uploads/2026/06/Sila6.jpg",
  "https://sashomecares.com/wp-content/uploads/2026/06/Sila2.jpg",
  "https://sashomecares.com/wp-content/uploads/2026/06/Sila3.jpg",
  "https://sashomecares.com/wp-content/uploads/2026/06/Sila5.jpg",
  "https://sashomecares.com/wp-content/uploads/2026/06/Sila4.jpg",
];

export default function AboutPartners() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 text-center lg:px-10 lg:py-20">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
        Our Partners
      </p>
      <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl">
        Pharmacy Partners
      </h2>
      <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[var(--text-body)]">
        We help patients start the health journey sooner.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-5">
        {LOGOS.map((src, i) => (
          <div
            key={src}
            className="flex items-center justify-center rounded-2xl border border-[var(--ba-line)] bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-lg"
          >
            <Image
              src={src}
              alt={`Pharmacy partner ${i + 1}`}
              width={140}
              height={80}
              className="h-auto w-full object-contain grayscale transition-all duration-300 hover:grayscale-0"
            />
          </div>
        ))}
      </div>
    </section>
  );
}