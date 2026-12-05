// A small, read-only MCP server (https://modelcontextprotocol.io) for AI agents.
// It only returns public information the website already shows: services, packages and contact details.
// No forms, no bookings, no patient data.
import { cmsGet, getSite, SITE_URL, stripHtml } from "@/lib/cms";

export const MCP_SERVER = { name: "sas-homecares", title: "SAS Homecares (Dubai home healthcare)", version: "1.0.0" };
export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];

type Json = Record<string, unknown>;
type Tool = { name: string; title: string; description: string; inputSchema: Json; run: (args: Json) => Promise<unknown> };

const slugArg = { type: "object", properties: { slug: { type: "string", description: "The slug from the list tool, e.g. doctor-at-home" } }, required: ["slug"] };
const noArgs = { type: "object", properties: {} };
const safeSlug = (v: unknown) => (typeof v === "string" && /^[a-z0-9-]{1,120}$/.test(v) ? v : null);

// Drops images, ids and SEO fields: agents need the facts, not the page furniture.
function trim(o: Json, drop = ["id", "heroImage", "iconKey", "seo", "status", "displayOrder", "featured", "navLabel", "createdAt", "updatedAt"]): Json {
  return Object.fromEntries(Object.entries(o).filter(([k, v]) => !drop.includes(k) && v !== null && v !== ""));
}

export const MCP_TOOLS: Tool[] = [
  {
    name: "get_contact_info",
    title: "Contact details",
    description: "Phone, WhatsApp, email, address, opening hours and areas served for SAS Homecares (Sila Al Shifa Home Healthcare), Dubai.",
    inputSchema: noArgs,
    run: async () => {
      const site = await getSite();
      const o = site.seo.organization;
      return {
        name: o.name,
        phone: site.contact?.phone || o.phone,
        whatsapp: site.contact?.whatsapp,
        email: site.contact?.email || o.email,
        address: [o.streetAddress, o.locality, o.region].filter(Boolean).join(", ") || site.contact?.address,
        openingHours: o.openingHours,
        areasServed: o.areaServed,
        website: SITE_URL,
        bookingPage: `${SITE_URL}/book-appointment`,
      };
    },
  },
  {
    name: "list_services",
    title: "List services",
    description: "List the home healthcare services (doctor, nurse, IV therapy, lab tests, physiotherapy and more) with a short summary and page link.",
    inputSchema: noArgs,
    run: async () => {
      const list = (await cmsGet<Json[]>("/services?limit=50")) ?? [];
      return { services: list.map((s) => ({ slug: s.slug, title: s.title, summary: s.tagline, url: `${SITE_URL}/services/${s.slug}` })) };
    },
  },
  {
    name: "get_service",
    title: "Service details",
    description: "Full details of one service: what it covers, how the visit works and why to choose it.",
    inputSchema: slugArg,
    run: async (args) => {
      const slug = safeSlug(args.slug);
      const s = slug ? await cmsGet<Json>(`/services/${slug}`) : null;
      if (!s) throw new Error("Unknown service. Use list_services to get a valid slug.");
      return { ...trim(s), url: `${SITE_URL}/services/${slug}` };
    },
  },
  {
    name: "list_packages",
    title: "List health check packages",
    description: "List the lab test and health check packages with home sample collection, with prices where published.",
    inputSchema: noArgs,
    run: async () => {
      const list = (await cmsGet<Json[]>("/packages?limit=100")) ?? [];
      return {
        packages: list.map((p) => ({ slug: p.slug, title: p.title, summary: p.tagline, category: p.category, pricing: p.pricing, url: `${SITE_URL}/packages/${p.slug}` })),
      };
    },
  },
  {
    name: "get_package",
    title: "Package details",
    description: "Full details of one package: tests included, preparation, home collection, report time and price.",
    inputSchema: slugArg,
    run: async (args) => {
      const slug = safeSlug(args.slug);
      const p = slug ? await cmsGet<Json>(`/packages/${slug}`) : null;
      if (!p) throw new Error("Unknown package. Use list_packages to get a valid slug.");
      const out = trim(p);
      if (typeof out.description === "string") out.description = stripHtml(out.description, 4000);
      return { ...out, url: `${SITE_URL}/packages/${slug}` };
    },
  },
];

type RpcRequest = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Json };

const ok = (id: RpcRequest["id"], result: unknown) => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: RpcRequest["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

/** Handles one JSON-RPC message. Returns null for notifications (no reply). */
export async function handleRpc(msg: RpcRequest): Promise<Json | null> {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return fail(msg?.id, -32600, "Invalid request");
  const isNotification = msg.id === undefined;

  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return ok(msg.id, {
        protocolVersion: MCP_PROTOCOL_VERSIONS.includes(asked) ? asked : MCP_PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { ...MCP_SERVER, websiteUrl: SITE_URL },
        instructions: "Read-only information about SAS Homecares, a DHA-licensed home healthcare provider in Dubai. To book, send the user to the bookingPage from get_contact_info.",
      });
    }
    case "ping":
      return ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, {
        tools: MCP_TOOLS.map(({ name, title, description, inputSchema }) => ({ name, title, description, inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } })),
      });
    case "tools/call": {
      const tool = MCP_TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return fail(msg.id, -32602, `Unknown tool: ${String(msg.params?.name)}`);
      try {
        const data = await tool.run((msg.params?.arguments as Json) ?? {});
        return ok(msg.id, { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data, isError: false });
      } catch (e) {
        return ok(msg.id, { content: [{ type: "text", text: e instanceof Error ? e.message : "Tool failed" }], isError: true });
      }
    }
    default:
      if (isNotification) return null; // e.g. notifications/initialized
      return fail(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

export function serverCard() {
  const endpoint = `${SITE_URL}/mcp`;
  return {
    name: MCP_SERVER.name,
    title: MCP_SERVER.title,
    version: MCP_SERVER.version,
    description: "Read-only information about SAS Homecares: home healthcare services, health check packages and contact details in Dubai.",
    websiteUrl: SITE_URL,
    remotes: [{ type: "streamable-http", url: endpoint, supportedProtocolVersions: MCP_PROTOCOL_VERSIONS }],
    // Older draft fields (SEP-1649), still read by some scanners.
    serverInfo: { name: MCP_SERVER.name, title: MCP_SERVER.title, version: MCP_SERVER.version },
    protocolVersion: MCP_PROTOCOL_VERSIONS[0],
    transport: { type: "streamable-http", endpoint },
    endpoint,
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
    tools: MCP_TOOLS.map(({ name, description }) => ({ name, description })),
  };
}
