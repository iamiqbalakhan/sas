"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_LEAD_CAPTURE, STORAGE, type LeadCaptureConfig, type WhatsAppRequest } from "./types";

// The dialog code is only downloaded when it is about to be shown, so it costs nothing on page load.
const LeadDialog = dynamic(() => import("./LeadDialog"), { ssr: false });

const WA_LINK = /^(https?:)?\/\/(wa\.me|wa\.link|api\.whatsapp\.com|web\.whatsapp\.com)\b|^whatsapp:/i;

function safeGet(store: () => Storage, key: string): string | null {
  try {
    return store().getItem(key);
  } catch {
    return null;
  }
}
function safeSet(store: () => Storage, key: string, value: string) {
  try {
    store().setItem(key, value);
  } catch {
    /* private mode */
  }
}
const local = () => window.localStorage;
const session = () => window.sessionStorage;

function pathHidden(path: string, hidePaths: string[]) {
  return hidePaths.some((p) => {
    const clean = p.replace(/\/+$/, "") || "/";
    return clean === "/" ? path === "/" : path === clean || path.startsWith(`${clean}/`);
  });
}

function anotherDialogOpen() {
  return Boolean(document.querySelector('[aria-modal="true"]:not([data-lead-dialog])'));
}

function userIsTyping() {
  const el = document.activeElement;
  return Boolean(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT"));
}

/** Service name for the WhatsApp message: data-wa-service on the link, else the page heading on service/package pages. */
function serviceFor(link: HTMLAnchorElement): string {
  const fromLink = link.closest<HTMLElement>("[data-wa-service]")?.dataset.waService;
  if (fromLink) return fromLink;
  if (/^\/(services|packages)\/[^/]+/.test(window.location.pathname)) {
    return document.querySelector("h1")?.textContent?.trim().slice(0, 120) ?? "";
  }
  return "";
}

function parseWhatsApp(href: string, fallbackNumber: string): { number: string; text: string } {
  try {
    const url = new URL(href, window.location.href);
    const host = url.hostname.toLowerCase();
    const text = url.searchParams.get("text") ?? "";
    let number = "";
    if (host === "wa.me") number = url.pathname.replace(/\D/g, "");
    else number = (url.searchParams.get("phone") ?? "").replace(/\D/g, "");
    return { number: number || fallbackNumber, text };
  } catch {
    return { number: fallbackNumber, text: "" };
  }
}

export default function LeadCapture({
  config,
  whatsappNumber,
  services,
}: {
  config?: Partial<LeadCaptureConfig> | null;
  whatsappNumber: string;
  services: string[];
}) {
  const cfg: LeadCaptureConfig = {
    whatsapp: { ...DEFAULT_LEAD_CAPTURE.whatsapp, ...(config?.whatsapp ?? {}) },
    popup: { ...DEFAULT_LEAD_CAPTURE.popup, ...(config?.popup ?? {}) },
  };
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const [mode, setMode] = useState<null | "popup" | "whatsapp">(null);
  const [waRequest, setWaRequest] = useState<WhatsAppRequest | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const [timerTick, setTimerTick] = useState(0);

  // Remember campaign tags from the landing URL for this visit, so leads show where they came from.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = {};
      for (const key of ["source", "medium", "campaign", "term", "content"]) {
        const v = params.get(`utm_${key}`);
        if (v) utm[key] = v.slice(0, 200);
      }
      for (const key of ["gclid", "fbclid"]) {
        const v = params.get(key);
        if (v) utm[key] = v.slice(0, 200);
      }
      if (Object.keys(utm).length) safeSet(session, STORAGE.utm, JSON.stringify(utm));
    } catch {
      /* ignore */
    }
  }, []);

  // WhatsApp buttons anywhere on the site: ask for name + phone first (once per visitor).
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const c = cfgRef.current;
      if (!c.whatsapp.formEnabled || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.dataset.waDirect !== undefined) return;
      const href = link.getAttribute("href") ?? "";
      if (!WA_LINK.test(href)) return;
      if (safeGet(local, STORAGE.done)) return; // already gave us their details: open WhatsApp straight away
      event.preventDefault();
      const { number, text } = parseWhatsApp(href, whatsappNumber);
      setWaRequest({ number, presetText: text, service: serviceFor(link) });
      setMode("whatsapp");
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [whatsappNumber]);

  // Timed pop-up: shows at each delay (seconds on the site this visit, across pages).
  useEffect(() => {
    const p = cfgRef.current.popup;
    if (!p.enabled || !p.delays.length) return;
    if (safeGet(local, STORAGE.done)) return;
    const snoozeUntil = Number(safeGet(local, STORAGE.snooze) || 0);
    if (snoozeUntil > Date.now()) return;
    if (!p.showOnMobile && window.matchMedia("(max-width: 767px)").matches) return;

    let start = Number(safeGet(session, STORAGE.start) || 0);
    if (!start) {
      start = Date.now();
      safeSet(session, STORAGE.start, String(start));
    }
    const shown = Number(safeGet(session, STORAGE.shown) || 0);
    const delays = [...p.delays].sort((a, b) => a - b);
    if (shown >= delays.length) return;

    const due = start + delays[shown] * 1000;
    let timer: number | undefined;

    const tryShow = () => {
      if (modeRef.current) return; // a lead dialog is already open
      const c = cfgRef.current.popup;
      if (
        document.visibilityState !== "visible" ||
        pathHidden(window.location.pathname, c.hidePaths) ||
        anotherDialogOpen() ||
        userIsTyping()
      ) {
        timer = window.setTimeout(tryShow, 5000);
        return;
      }
      safeSet(session, STORAGE.shown, String(shown + 1));
      setMode("popup");
    };

    timer = window.setTimeout(tryShow, Math.max(0, due - Date.now()));
    return () => window.clearTimeout(timer);
  }, [timerTick]);

  const close = useCallback((result: "closed" | "submitted") => {
    const current = modeRef.current;
    setMode(null);
    setWaRequest(null);
    if (result === "submitted") {
      safeSet(local, STORAGE.done, String(Date.now()));
      return;
    }
    if (current === "popup") {
      const p = cfgRef.current.popup;
      const shown = Number(safeGet(session, STORAGE.shown) || 0);
      if (shown >= p.delays.length && p.snoozeDays > 0) {
        safeSet(local, STORAGE.snooze, String(Date.now() + p.snoozeDays * 86400000));
      }
    }
    setTimerTick((t) => t + 1); // schedule the next pop-up time, if any
  }, []);

  if (!mode) return null;

  return (
    <LeadDialog
      mode={mode}
      config={cfg}
      services={services}
      whatsapp={waRequest}
      whatsappNumber={whatsappNumber}
      onClose={close}
    />
  );
}
