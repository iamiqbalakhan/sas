"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, LoaderCircle, Phone, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { STORAGE, type LeadCaptureConfig, type WhatsAppRequest } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1/public").replace(/\/$/, "");

type Props = {
  mode: "popup" | "whatsapp";
  config: LeadCaptureConfig;
  services: string[];
  whatsapp: WhatsAppRequest | null;
  whatsappNumber: string;
  onClose: (result: "closed" | "submitted") => void;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function track(source: string) {
  try {
    window.dataLayer?.push({ event: "generate_lead", lead_source: source });
    window.gtag?.("event", "generate_lead", { lead_source: source });
    window.fbq?.("track", source === "whatsapp" ? "Contact" : "Lead", { content_name: `website_${source}` });
  } catch {
    /* analytics must never break the form */
  }
}

function utm(): Record<string, string> | undefined {
  try {
    const raw = window.sessionStorage.getItem(STORAGE.utm);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

/** Accepts UAE numbers (05x / 5x / +971 / 00971) and international numbers with a + or 00. */
export function normalisePhone(input: string): string | null {
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("971")) return `+${digits}`;
  if (digits.startsWith("0")) return `+971${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith("5")) return `+971${digits}`;
  return `+${digits}`;
}

function sendLead(body: Record<string, unknown>, keepalive: boolean) {
  // JSON sent as text/plain: no CORS preflight, so it also survives the page switching to WhatsApp.
  return fetch(`${API_URL}/leads`, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8", Accept: "application/json" },
    body: JSON.stringify(body),
    keepalive,
  });
}

function whatsappUrl(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

function openWhatsApp(url: string) {
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = url;
}

export default function LeadDialog({ mode, config, services, whatsapp, whatsappNumber, onClose }: Props) {
  const isWa = mode === "whatsapp";
  const copy = isWa ? config.whatsapp : config.popup;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(whatsapp?.service ?? "");
  const [website, setWebsite] = useState(""); // honeypot
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => firstField.current?.focus({ preventScroll: true }), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(done ? "submitted" : "closed");
      if (e.key === "Tab" && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll<HTMLElement>("input:not([tabindex='-1']),select,button,a[href]");
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [onClose, done]);

  function buildMessage(cleanName: string) {
    const svc = service.trim();
    if (whatsapp?.presetText) {
      return `Hi, I am ${cleanName}. ${whatsapp.presetText}`;
    }
    return (config.whatsapp.message || "Hi SAS Homecares, I am {name}. I would like help with {service}.")
      .split("{name}").join(cleanName)
      .split("{service}").join(svc || "your home healthcare services");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setError("");
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanPhone = normalisePhone(phone);
    if (cleanName.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!cleanPhone) {
      setError("Please enter a valid phone number, e.g. 050 123 4567.");
      return;
    }

    const body = {
      name: cleanName,
      phone: cleanPhone,
      source: mode,
      service: service.trim() || undefined,
      page: window.location.href.slice(0, 500),
      utm: utm(),
      website,
    };

    if (isWa) {
      // Open WhatsApp in the same tap (so browsers don't block it); the lead is saved in the background.
      const number = whatsapp?.number || whatsappNumber;
      sendLead({ ...body, message: buildMessage(cleanName) }, true).catch(() => undefined);
      track("whatsapp");
      openWhatsApp(whatsappUrl(number, buildMessage(cleanName)));
      onClose("submitted");
      return;
    }

    setSending(true);
    try {
      const res = await sendLead(body, false);
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || "Something went wrong. Please try again.");
      }
      track("popup");
      setDone(true);
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "We couldn't send this. Please check your connection or call us.");
    } finally {
      setSending(false);
    }
  }

  function skipToWhatsApp() {
    const number = whatsapp?.number || whatsappNumber;
    openWhatsApp(whatsappUrl(number, whatsapp?.presetText || "Hello SAS Homecares, I would like to know more about your services."));
    onClose("closed");
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-[var(--ba-line)] bg-white px-3.5 text-base text-[var(--ba-navy-deep)] outline-none transition placeholder:text-[#8a94a6] focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/20";

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-[var(--ba-navy-deep)]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose(done ? "submitted" : "closed");
      }}
    >
      <div
        ref={dialogRef}
        data-lead-dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-dialog-title"
        className="lead-dialog-in relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <button
          type="button"
          onClick={() => onClose(done ? "submitted" : "closed")}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ba-navy-deep)]/5 text-[var(--ba-navy-deep)] transition hover:bg-[var(--ba-navy-deep)]/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {done ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <p id="lead-dialog-title" className="mt-4 font-display text-xl text-[var(--ba-navy-deep)]">
              {config.popup.successText || "Thank you! Our care team will call you shortly."}
            </p>
            <button
              type="button"
              onClick={() => onClose("submitted")}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] px-6 text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="flex items-center gap-3 pr-8">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isWa ? "bg-[#25D366] text-white" : "bg-[var(--ba-gold)]/15 text-[var(--ba-navy-deep)]"}`}
              >
                {isWa ? <FaWhatsapp className="h-6 w-6" aria-hidden="true" /> : <Phone className="h-5 w-5" aria-hidden="true" />}
              </span>
              <h2 id="lead-dialog-title" className="font-display text-xl leading-tight text-[var(--ba-navy-deep)]">
                {copy.title}
              </h2>
            </div>
            {copy.text && <p className="mt-3 text-sm leading-6 text-[#5b6577]">{copy.text}</p>}

            <div className="mt-5 space-y-3">
              <div>
                <label htmlFor="lead-name" className="mb-1.5 block text-xs font-semibold text-[var(--ba-navy-deep)]/75">
                  Your name
                </label>
                <input
                  ref={firstField}
                  id="lead-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={120}
                  placeholder="Full name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lead-phone" className="mb-1.5 block text-xs font-semibold text-[var(--ba-navy-deep)]/75">
                  Mobile number
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  maxLength={20}
                  placeholder="050 123 4567"
                  className={inputClass}
                />
              </div>
              {!isWa && config.popup.askService && services.length > 0 && (
                <div>
                  <label htmlFor="lead-service" className="mb-1.5 block text-xs font-semibold text-[var(--ba-navy-deep)]/75">
                    What do you need? <span className="font-normal text-[#8a94a6]">(optional)</span>
                  </label>
                  <select id="lead-service" value={service} onChange={(e) => setService(e.target.value)} className={inputClass}>
                    <option value="">Choose a service</option>
                    {services.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {/* Honeypot: hidden from people, bots fill it in. */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px opacity-0"
              />
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition disabled:opacity-60 ${
                isWa ? "bg-[#25D366] text-white hover:bg-[#20bd5a]" : "bg-[var(--ba-navy-deep)] text-white hover:bg-[var(--ba-navy)]"
              }`}
            >
              {sending ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isWa ? (
                <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
              ) : null}
              {isWa ? "Start WhatsApp chat" : config.popup.buttonText || "Call me back"}
            </button>

            {isWa && config.whatsapp.allowSkip && (
              <button type="button" onClick={skipToWhatsApp} className="mt-3 w-full text-center text-xs font-semibold text-[#5b6577] underline underline-offset-2">
                Skip and open WhatsApp
              </button>
            )}
            <p className="mt-3 text-center text-[11px] leading-5 text-[#8a94a6]">
              DHA-licensed care, 24/7. We only use your number to help with your request.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
