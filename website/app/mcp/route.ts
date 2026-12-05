import { handleRpc } from "@/lib/mcp";

// MCP endpoint (Streamable HTTP, stateless, JSON responses). See lib/mcp.ts for the tools.
export const dynamic = "force-dynamic";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
};

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 64_000) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request too large" } }, { status: 413, headers: cors });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: cors });
  }

  const batch = Array.isArray(body) ? body.slice(0, 20) : [body];
  const replies = (await Promise.all(batch.map((m) => handleRpc(m as never)))).filter(Boolean);
  if (replies.length === 0) return new Response(null, { status: 202, headers: cors });
  return Response.json(Array.isArray(body) ? replies : replies[0], { headers: { ...cors, "Cache-Control": "no-store" } });
}

// No server-to-client stream: this server only answers requests.
export function GET() {
  return new Response("This MCP server uses POST (Streamable HTTP). Server card: /.well-known/mcp/server-card.json", {
    status: 405,
    headers: { ...cors, Allow: "POST, OPTIONS" },
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
