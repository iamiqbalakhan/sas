"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import faqService, { FAQ } from "@/services/faq.service";

type FAQsProps = {
  eyebrow?: string | null;
  title?: string | null;
  description?: string | null;
};

export default function FAQs({ eyebrow, title, description }: FAQsProps = {}) {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const data = await faqService.getFaqs();

        setFaqs(data);

        // Open first FAQ by default
        if (data.length > 0) {
          setOpenId(data[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch FAQs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  const toggleFaq = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-8 px-6 pt-10 pb-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10 lg:pt-16 lg:pb-8">
      {/* Left - Image */}
      <div className="relative">
        <div className="relative overflow-hidden rounded-[28px]">
          <Image
            src="/faqs-image.webp"
            alt="Professional home healthcare"
            width={600}
            height={700}
            className="h-[480px] w-full object-cover sm:h-[560px]"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

          {/* Bottom content */}
          <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-9">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">
              SAS Homecares
            </p>

            <h3 className="mt-2 max-w-sm font-display text-2xl leading-tight sm:text-3xl">
              Quality healthcare, right at your doorstep.
            </h3>
          </div>
        </div>
      </div>

      {/* Right - FAQs */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
          {eyebrow || "Frequently Asked Questions"}
        </p>

        <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
          {title || "Everything you need to know about home healthcare."}
        </h2>

        <p className="mt-5 max-w-2xl leading-relaxed text-[var(--text-body)]">
          {description ||
            "Have questions about our home healthcare services? Find answers to the most common questions below."}
        </p>

        <div className="mt-8">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2
                className="animate-spin text-[var(--accent)]"
                size={28}
              />
            </div>
          ) : faqs.length === 0 ? (
            <div className="rounded-2xl border border-[var(--ba-line)] bg-white p-6 text-center text-[var(--text-body)]">
              No FAQs available at the moment.
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => {
                const isOpen = openId === faq.id;

                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                      isOpen
                        ? "border-[var(--accent)]/40 shadow-md"
                        : "border-[var(--ba-line)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-6"
                    >
                      <span className="text-base font-semibold leading-relaxed text-[var(--text-primary)] sm:text-[17px]">
                        {faq.question}
                      </span>

                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                          isOpen
                            ? "bg-[var(--ba-navy-deep)] text-white"
                            : "bg-[var(--ba-line)] text-[var(--text-primary)]"
                        }`}
                      >
                        <ChevronDown
                          size={18}
                          className={`transition-transform duration-300 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                          <div className="h-px bg-[var(--ba-line)]" />

                          <p className="pt-4 text-sm leading-7 text-[var(--text-body)] sm:text-base">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
