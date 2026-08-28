import { createFileRoute } from "@tanstack/react-router";

const ZCU_API = "https://mempool.zerochill.com";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "Content-Type, Authorization" } as const;

async function proxy(path: string, method: string, body: BodyInit | null) {
  const upstream = await fetch(`${ZCU_API}/api/v1/${path}`, { method, body, headers: { accept: "application/json" } });
  const contentType = upstream.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return Response.json({ error: "ZCU endpoint unavailable", path: `/api/v1/${path}` }, { status: 501, headers: CORS });
  const headers = new Headers(CORS);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "public, max-age=5");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/api/v1/$")({ server: { handlers: {
  GET: async ({ request, params }) => proxy(`${params._splat ?? ""}${new URL(request.url).search}`, "GET", null),
  POST: async ({ request, params }) => proxy(`${params._splat ?? ""}${new URL(request.url).search}`, "POST", await request.arrayBuffer()),
  OPTIONS: async () => new Response(null, { status: 204, headers: { ...CORS, "access-control-max-age": "86400" } }),
} } });
