"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { Star, BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import Script from "next/script";

const reviews = [
  {
    name: "A. Al Mansoori",
    time: "2 months ago",
    text: "The nurse arrived within 25 minutes and was incredibly gentle with my father. Professional from start to finish.",
  },
  {
    name: "R. Fernandes",
    time: "3 months ago",
    text: "Booked a doctor at home late at night and someone was at our door quickly. Genuinely reassuring service.",
  },
  {
    name: "S. Khan",
    time: "3 months ago",
    text: "Lab tests done at home saved us a stressful hospital trip. Results came back fast and clearly explained.",
  },
];

const REVIEW_LINK =
  "https://google.com/maps/place//data=!4m3!3m2!1s0x3e5f43cbbf78af43%3A0x35567f5a86467c09!12i1";

export default function Testimonials() {
  const [start, setStart] = useState(0);

  const prev = () => setStart((i) => (i - 1 + reviews.length) % reviews.length);

  const next = () => setStart((i) => (i + 1) % reviews.length);

  const visible = [reviews[start], reviews[(start + 1) % reviews.length]];

  return (
    <section className="bg-[var(--ba-paper)] pt-8 pb-12 lg:pt-10 lg:pb-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Heading */}
        <div className="grid gap-6 lg:grid-cols-[290px_1fr] lg:gap-8">
          {/* Google Business Card */}

          <div className="rounded-[28px] border border-[var(--ba-line)] bg-white p-8 shadow-sm">
            <div className="flex items-center gap-4">
              <FcGoogle className="h-12 w-12 shrink-0" />

              <div>
                <h3 className="font-display text-xl text-[var(--text-primary)]">
                  SAS Homecares
                </h3>

                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Sila Al Shifa Home Healthcare Center L.L.C
                </p>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <span className="font-display text-5xl leading-none text-[var(--text-primary)]">
                4.9
              </span>

              <div>
                <div className="flex gap-1 text-[var(--accent)]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  ))}
                </div>

                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Based on 63 Google Reviews
                </p>
              </div>
            </div>

            <a
              href={REVIEW_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring mt-8 inline-flex w-full items-center justify-center rounded-full border border-[var(--ba-navy-deep)] px-6 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition-all duration-300 hover:bg-[var(--ba-navy-deep)] hover:text-[var(--text-white)]"
            >
              Write a Google Review
            </a>
          </div>

          {/* Review Cards */}

          <div>
            <div className="grid gap-6 sm:grid-cols-2">
              {visible.map((review) => (
                <article
                  key={review.name}
                  className="rounded-[24px] border border-[var(--ba-line)] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] text-lg font-semibold text-[var(--text-white)]">
                        {review.name.charAt(0)}
                      </div>

                      <div>
                        <h4 className="font-semibold text-[var(--text-primary)]">
                          {review.name}
                        </h4>

                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                          {review.time}
                        </p>
                      </div>
                    </div>

                    <BadgeCheck size={20} className="text-[#4285F4]" />
                  </div>

                  <div className="mt-5 flex gap-1 text-[var(--accent)]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        fill="currentColor"
                        strokeWidth={0}
                      />
                    ))}
                  </div>

                  <p className="mt-5 text-[15px] leading-7 text-[var(--text-body)]">
                    {review.text}
                  </p>
                </article>
              ))}
            </div>
            {/* Bottom Controls */}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={prev}
                  aria-label="Previous review"
                  className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ba-navy-deep)]"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={next}
                  aria-label="Next review"
                  className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ba-navy-deep)]"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-[var(--ba-line)] bg-white px-4 py-2">
                <FcGoogle className="h-[18px] w-[18px] shrink-0" />

                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Verified Google Reviews
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
