"use client";

import { useEffect } from "react";

// Tells Admin → SEO → 404 monitor which address was missed (runs once per 404 view).
export default function NotFoundBeacon({ apiUrl }: { apiUrl: string }) {
  useEffect(() => {
    const body = JSON.stringify({ path: window.location.pathname, referrer: document.referrer || null, userAgent: navigator.userAgent });
    const url = `${apiUrl}/not-found`;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain" })))) {
      fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body, keepalive: true }).catch(() => undefined);
    }
  }, [apiUrl]);

  return null;
}
