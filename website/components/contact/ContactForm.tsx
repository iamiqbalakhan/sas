"use client";

import { useState, type FormEvent } from "react";
import formSubmissionService from "@/services/formSubmission.service";

const SERVICES = [
  "Doctor at Home",
  "Nurse at Home",
  "IV Therapy at Home",
  "Lab Test at Home",
  "Physiotherapy at Home",
  "On Call Psychologist",
  "On Call Wellness Therapist",
  "Personalized Home Care",
  "Other",
];

// WebMCP declarative tool: in-browser AI agents can fill this form for the visitor,
// who still reviews it and presses Send (no toolautosubmit).
const webMcpForm = {
  toolname: "send_contact_message",
  tooldescription:
    "Send a message to the SAS Homecares team in Dubai to ask a question or request a call back about a home healthcare service. The team replies by phone or email.",
} as Record<string, string>;
const param = (d: string) => ({ toolparamdescription: d }) as Record<string, string>;

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Submitted through WebMCP: hand the result back to the agent.
    const agent = e.nativeEvent as SubmitEvent & { agentInvoked?: boolean; respondWith?: (p: Promise<unknown>) => void };
    let done: (v: string) => void = () => {};
    if (agent.agentInvoked && agent.respondWith) agent.respondWith(new Promise<string>((r) => (done = r)));

    setStatus("sending");
    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: `+971${String(formData.get("phone") || "").trim()}`,
      service: String(formData.get("service") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    try {
      await formSubmissionService.createContactSubmission(payload);

      setStatus("sent");
      form.reset();
      done("Message sent. The SAS Homecares team will contact the visitor shortly.");
    } catch (error: any) {
      setStatus("idle");
      done("Sending failed: " + (error?.response?.data?.message || "please try again."));

      setError(
        error?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  }

  const inputClass =
    "focus-ring mt-2 w-full rounded-xl border border-[var(--ba-line)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none";

  return (
    <div className="rounded-[24px] border border-[var(--ba-line)] bg-white p-6 shadow-sm sm:p-8">
      <h2 className="font-display text-2xl text-[var(--text-primary)]">
        Send a Message
      </h2>

      <p className="mt-2 text-sm text-[var(--text-body)]">
        Fill out the form and our team will contact you shortly.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-5" {...webMcpForm}>
        <div>
          <label
            htmlFor="name"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            Full Name
          </label>

          <input
            id="name"
            name="name"
            {...param("Full name of the person to contact")}
            type="text"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            Email Address
          </label>

          <input
            id="email"
            name="email"
            {...param("Email address for the reply")}
            type="email"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            Phone Number
          </label>

          <div className="mt-2 flex overflow-hidden rounded-xl border border-[var(--ba-line)]">
            <span className="flex items-center bg-[var(--ba-paper)] px-4 text-sm font-medium text-[var(--text-muted)]">
              +971
            </span>

            <input
              id="phone"
              name="phone"
            {...param("UAE mobile number without the +971 prefix, e.g. 501234567")}
              type="tel"
              required
              className="focus-ring w-full px-4 py-3 text-sm text-[var(--text-primary)] outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="service"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            Service Interested In
          </label>

          <select id="service" name="service" required className={inputClass} {...param("The service the message is about")}>
            <option value="">Select Service</option>

            {SERVICES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="message"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            Message
          </label>

          <textarea
            id="message"
            name="message"
            {...param("The question or request, e.g. preferred time for a call back")}
            rows={4}
            required
            className={`${inputClass} resize-none`}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {status === "sent" && (
          <p className="text-sm text-green-600">
            Your message has been submitted successfully.
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="focus-ring mt-2 inline-flex w-full items-center justify-center rounded-full bg-[var(--ba-navy-deep)] px-7 py-3.5 font-semibold text-[var(--text-white)] transition-colors hover:bg-[var(--ba-navy)] disabled:opacity-60 sm:w-fit"
        >
          {status === "sending"
            ? "Sending..."
            : status === "sent"
              ? "Message Sent ✓"
              : "Send Message"}
        </button>
      </form>
    </div>
  );
}
