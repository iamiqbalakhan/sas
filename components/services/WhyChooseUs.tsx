"use client";

import { ShieldCheck, Clock3, CheckCircle2, Star } from "lucide-react";

const WHY_US = [
  {
    title: "Qualified Team",
    desc: "Experienced DHA licensed doctors, nurses and specialists.",
    icon: ShieldCheck,
  },
  {
    title: "Fast Response",
    desc: "Quick appointment scheduling with rapid home visits.",
    icon: Clock3,
  },
  {
    title: "Personalized Care",
    desc: "Every patient receives a tailored treatment plan.",
    icon: CheckCircle2,
  },
  {
    title: "24/7 Availability",
    desc: "Healthcare support whenever your family needs it.",
    icon: Star,
  },
];

const PROCESS = [
  {
    step: "01",
    title: "Choose Service",
    desc: "Browse our healthcare services and select the treatment you require.",
  },
  {
    step: "02",
    title: "Book Appointment",
    desc: "Call us or book instantly through WhatsApp at your preferred time.",
  },
  {
    step: "03",
    title: "Receive Care",
    desc: "Our DHA licensed healthcare professionals visit your home.",
  },
];

export default function WhyChooseUsSection() {



  return (
    <section
      className="py-28 bg-gradient-to-b from-[var(--ba-paper)] to-white"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* ================= WHY CHOOSE US ================= */}

        <div>
          <div  className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--ba-gold)]">
              Why Choose SAS
            </span>

            <h2 className="mt-5 text-4xl font-bold text-[var(--text-primary)] md:text-5xl">
              Trusted Home Healthcare
            </h2>

            <p className="mt-5 text-lg leading-8 text-[var(--text-body)]">
              We combine experienced healthcare professionals, rapid response
              and compassionate care to deliver premium medical services in the
              comfort of your home.
            </p>
          </div>

          <div
           
            className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4"
          >
            {WHY_US.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group relative overflow-hidden rounded-[30px] border border-[var(--ba-line)] bg-gradient-to-b from-white to-[var(--ba-cream)] p-8 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-[var(--ba-gold)]/40 hover:shadow-2xl"
                >
                  <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[var(--ba-gold)]/5 blur-3xl transition group-hover:bg-[var(--ba-gold)]/10" />

                  <div className="relative">
                    <div
                      data-icon-box
                      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ba-gold)]/10 transition-all duration-300 group-hover:bg-[var(--ba-gold)]"
                    >
                      <Icon className="h-8 w-8 text-[var(--ba-gold)] transition group-hover:text-[var(--ba-navy-deep)]" />
                    </div>

                    <h3 className="mt-7 text-xl font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>

                    <p className="mt-4 leading-7 text-[var(--text-body)]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= HOW IT WORKS ================= */}

        <div className="mt-32">
          <div  className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--ba-gold)]">
              How It Works
            </span>

            <h2 className="mt-5 text-4xl font-bold text-[var(--text-primary)] md:text-5xl">
              Healthcare In Three Easy Steps
            </h2>

            <p className="mt-5 text-lg leading-8 text-[var(--text-body)]">
              Book your appointment in minutes and let our professionals take
              care of the rest.
            </p>
          </div>

          <div
          
            className="relative mt-20 grid gap-10 md:grid-cols-3"
          >
            <div
             
              className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-[var(--ba-gold)]/40 to-transparent md:block"
            />

            {PROCESS.map((item) => (
              <div key={item.step} className="group relative text-center">
                <div
                  data-step-circle
                  className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-full border-8 border-white bg-[var(--ba-gold)] shadow-xl transition-all duration-300 group-hover:scale-110"
                >
                  <span className="text-2xl font-bold text-[var(--ba-navy-deep)]">
                    {item.step}
                  </span>
                </div>

                <div
                  data-step-card
                  className="mt-8 rounded-[28px] border border-[var(--ba-line)] bg-white p-8 shadow-sm transition-all duration-500 group-hover:-translate-y-2 group-hover:border-[var(--ba-gold)]/40 group-hover:shadow-xl"
                >
                  <h3 className="text-2xl font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>

                  <p className="mt-4 leading-7 text-[var(--text-body)]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
