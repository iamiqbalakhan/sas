"use client";

const partners = [
  { name: "Partner One", logo: "/images/partners/partners1.webp", width: 210, height: 96 },
  { name: "Partner Two", logo: "/images/partners/partners2.webp", width: 271, height: 96 },
  { name: "Partner Three", logo: "/images/partners/partners3.webp", width: 178, height: 96 },
  { name: "Partner Four", logo: "/images/partners/partners4.webp", width: 154, height: 96 },
  { name: "Partner Five", logo: "/images/partners/partners5.webp", width: 329, height: 96 },
  { name: "Partner Six", logo: "/images/partners/partners6.webp", width: 171, height: 96 },
];

export default function Partners() {
  const track = [...partners, ...partners];

  return (
    <section className="border-y border-[var(--ba-navy-deep)]/8 bg-white py-8 sm:py-9">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[var(--ba-gold)]/70" />

          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ba-navy-deep)]/55 sm:text-[11px]">
            Trusted Healthcare Partners
          </p>

          <span className="h-px w-8 bg-[var(--ba-gold)]/70" />
        </div>

        {/* Partner Marquee */}
        <div className="relative mt-6 overflow-hidden">
          {/* Left Fade */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white via-white/90 to-transparent sm:w-24" />

          {/* Right Fade */}
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white via-white/90 to-transparent sm:w-24" />

          <div className="partners-marquee-viewport">
            <ul className="partners-track">
              {track.map((partner, index) => (
                <li
                  key={`${partner.name}-${index}`}
                  className="partner-item"
                  aria-hidden={index >= partners.length}
                >
                  <div className="partner-logo-wrap">
                    <img
                      src={partner.logo}
                      alt={index < partners.length ? partner.name : ""}
                      width={partner.width}
                      height={partner.height}
                      loading="lazy"
                      decoding="async"
                      className="partner-logo"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Small credibility line */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--ba-gold)]" />

          <p className="text-[10px] font-medium tracking-wide text-[var(--ba-navy-deep)]/45">
            Working together to deliver better care at home
          </p>
        </div>
      </div>

      <style jsx>{`
        .partners-marquee-viewport {
          width: 100%;
          overflow: hidden;
        }

        .partners-track {
          display: flex;
          width: max-content;
          align-items: center;
          gap: 3rem;
          margin: 0;
          padding: 0 2rem;
          list-style: none;
          animation: partners-scroll 28s linear infinite;
          will-change: transform;
        }

        .partners-marquee-viewport:hover .partners-track {
          animation-play-state: paused;
        }

        .partner-item {
          display: flex;
          height: 58px;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
        }

        .partner-logo-wrap {
          display: flex;
          height: 48px;
          min-width: 110px;
          align-items: center;
          justify-content: center;
          padding: 6px 14px;
          border-radius: 10px;
          transition:
            transform 0.3s ease,
            opacity 0.3s ease;
        }

        .partner-logo {
          display: block;
          width: auto;
          max-width: 145px;
          height: 38px;
          object-fit: contain;
          opacity: 0.62;
          filter: grayscale(100%);
          transition:
            opacity 0.3s ease,
            filter 0.3s ease,
            transform 0.3s ease;
        }

        .partner-logo-wrap:hover {
          transform: translateY(-2px);
        }

        .partner-logo-wrap:hover .partner-logo {
          opacity: 1;
          filter: grayscale(0%);
          transform: scale(1.04);
        }

        @keyframes partners-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        @media (max-width: 640px) {
          .partners-track {
            gap: 2rem;
            padding: 0 1rem;
            animation-duration: 24s;
          }

          .partner-item {
            height: 50px;
          }

          .partner-logo-wrap {
            min-width: 90px;
            height: 42px;
            padding: 5px 10px;
          }

          .partner-logo {
            max-width: 110px;
            height: 32px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .partners-track {
            animation: none;
            flex-wrap: wrap;
            justify-content: center;
            width: 100%;
            gap: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
}
