import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

const locations = [
  {
    name: "Dubai",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    description: "Home healthcare and sample collection across Dubai.",
    arrival: "Typical arrival: 30 minutes",
    charge: "Home collection is free.",
    areas: [
      "Bur Dubai",
      "Deira",
      "Al Nahda",
      "Al Barsha",
      "Dubai Marina",
      "JBR",
      "JVC",
      "JLT",
      "Downtown Dubai",
      "Business Bay",
      "DIFC",
      "Jumeirah",
      "Silicon Oasis",
      "Palm Jumeirah",
    ],
  },
  {
    name: "Abu Dhabi",
    image:
      "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=800&q=80",
    description: "Professional home healthcare services across Abu Dhabi.",
    arrival: "Typical arrival: Confirm at booking",
    charge: "Collection charge confirmed at booking.",
    areas: [
      "Al Reem Island",
      "Khalifa City",
      "Al Khalidiyah",
      "Mussafah",
      "Al Raha",
      "Mohammed Bin Zayed City",
    ],
  },
  {
    name: "Sharjah",
    image:
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80",
    description: "Convenient home sample collection across Sharjah.",
    arrival: "Typical arrival: 45–60 minutes",
    charge: "Collection charge confirmed at booking.",
    areas: [
      "Al Nahda",
      "Al Majaz",
      "Al Qasimia",
      "Al Khan",
      "Al Taawun",
      "Muwaileh",
      "Rolla",
      "University City",
    ],
  },
  {
    name: "Ajman",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    description: "Home sample collection and healthcare services in Ajman.",
    arrival: "Typical arrival: 45–60 minutes",
    charge: "Collection charge confirmed at booking.",
    areas: [
      "Ajman Corniche",
      "Al Nuaimiya",
      "Al Rashidiya",
      "Al Jurf",
      "Emirates City",
      "Al Rumailah",
    ],
  },
];

export default function AreasWeCover() {
  return (
    <section className="border-y border-[var(--ba-line)] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--ba-gold)]">
            Coverage
          </p>

          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Areas We Cover
          </h2>

          <p className="mt-4 text-base leading-7 text-[var(--text-body)]">
            We provide convenient home healthcare and sample collection across
            Dubai, Abu Dhabi, Sharjah and Ajman.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {locations.map((location) => (
            <article
              key={location.name}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--ba-line)] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[var(--ba-gold)]/60 hover:shadow-md"
            >
              <div className="relative aspect-[16/8] overflow-hidden bg-[var(--ba-paper)]">
                <Image
                  src={location.image}
                  alt={`${location.name} city coverage`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[var(--ba-navy-deep)]">
                  <MapPin size={12} />
                  {location.name}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {location.name}
                </h3>

                <p className="mt-2 text-sm leading-5 text-[var(--text-body)]">
                  {location.description}
                </p>

                <div className="mt-3 space-y-1 text-xs leading-5 text-[var(--text-body)]">
                  <p>{location.arrival}</p>
                  <p>{location.charge}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {location.areas.map((area) => (
                    <span
                      key={area}
                      className="rounded-md border border-[var(--ba-line)] bg-[var(--ba-paper)] px-2 py-1 text-[10px] leading-4 text-[var(--text-body)]"
                    >
                      {area}
                    </span>
                  ))}
                </div>

                <div className="mt-auto border-t border-[var(--ba-line)] pt-3 mt-4">
                  <Link
                    href="/services/lab-test-at-home"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:text-[var(--ba-gold)]"
                  >
                    Lab test at home
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
