"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

// Pages that already have their own sticky button at the bottom.
const HIDDEN_ON = ["/book-appointment", "/create-your-own-test"];

function track(name: string) {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
    w.gtag?.("event", name);
    if (name === "click_call") w.fbq?.("track", "Contact");
  } catch {
    /* ignore */
  }
}

/**
 * Sticky Call / WhatsApp / Book bar on phones. Fixed position + body padding set in CSS,
 * so it never moves page content (no layout shift). WhatsApp taps go through the lead form.
 */
export default function MobileActionBar({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const pathname = usePathname() || "/";
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  const tel = phone.replace(/[^\d+]/g, "");
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold";

  return (
    <nav
      aria-label="Quick contact"
      className="mobile-action-bar fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-[var(--ba-navy-deep)] pb-[env(safe-area-inset-bottom)] text-white shadow-[0_-4px_16px_rgba(0,0,0,0.15)] md:hidden"
    >
      <a href={`tel:${tel}`} onClick={() => track("click_call")} className={item}>
        <Phone className="h-5 w-5" aria-hidden="true" />
        Call
      </a>
      <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={`${item} text-[#25D366]`}>
        <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
        <span className="text-white">WhatsApp</span>
      </a>
      <Link
        href="/book-appointment"
        onClick={() => track("click_book")}
        className={`${item} m-1.5 rounded-xl bg-[var(--ba-gold)] text-[var(--ba-navy-deep)]`}
      >
        <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        Book now
      </Link>
    </nav>
  );
}
