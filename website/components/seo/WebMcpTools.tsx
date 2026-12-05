"use client";

import { useEffect } from "react";

// WebMCP: tools that AI agents running in the visitor's browser can call (https://webmachinelearning.github.io/webmcp/).
// Read-only tools plus one that opens the booking page. Nothing here submits personal data:
// the contact form has its own declarative tool, and the visitor still presses Send.

type Contact = { name: string; phone?: string; whatsapp?: string; email?: string; address?: string; hours?: string; areas?: string[] };
type ServiceLink = { slug: string; title: string; tagline?: string | null };

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
};
type ModelContext = { registerTool: (tool: Tool, opts?: { signal?: AbortSignal }) => unknown };

export default function WebMcpTools({ contact, services, siteUrl }: { contact: Contact; services: ServiceLink[]; siteUrl: string }) {
  useEffect(() => {
    const mc = ((document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext) as ModelContext | undefined;
    if (!mc?.registerTool) return;

    const controller = new AbortController();
    const list = services.map((s) => ({ name: s.title, description: s.tagline ?? "", url: `${siteUrl}/services/${s.slug}` }));
    const tools: Tool[] = [
      {
        name: "get_contact_info",
        description: `Phone, WhatsApp, email, address, opening hours and areas served for ${contact.name}, a home healthcare provider in Dubai.`,
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true },
        execute: () => ({ ...contact, bookingPage: `${siteUrl}/book-appointment`, contactPage: `${siteUrl}/contact` }),
      },
      {
        name: "list_services",
        description: "List the home healthcare services offered (doctor, nurse, IV therapy, lab tests and more), with a link to each service page.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true },
        execute: () => ({ services: list }),
      },
      {
        name: "open_booking_page",
        description: "Open the page where the visitor can book a home visit. Pass a service slug from list_services to open that service's page instead.",
        inputSchema: { type: "object", properties: { service: { type: "string", description: "Optional service slug, e.g. doctor-at-home" } } },
        execute: ({ service }) => {
          const known = typeof service === "string" && services.some((s) => s.slug === service);
          const url = known ? `/services/${service}` : "/book-appointment";
          window.location.assign(url);
          return `Opening ${siteUrl}${url}`;
        },
      },
    ];

    const register = () => tools.forEach((t) => {
      try { mc.registerTool(t, { signal: controller.signal }); } catch { /* tool already registered */ }
    });
    // After the page is idle, so it never competes with the first paint.
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(register);
    else setTimeout(register, 1);

    return () => controller.abort();
  }, [contact, services, siteUrl]);

  return null;
}
