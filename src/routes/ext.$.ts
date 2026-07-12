import { createFileRoute } from "@tanstack/react-router";

const LEGACY = "https://explorer.texitcoin.org";

// Mirror the legacy Iquidus /ext/* API surface (getmoneysupply, getlasttxs,
// getnetworkpeers, getaddress, getbalance, getcurrentprice, ...).
async function proxy(url: string, method: string, body: BodyInit | null) {
  const upstream = await fetch(url, { method, body });
  const headers = new Headers();
  const ct = upstream.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  headers.set("access-control-allow-headers", "Content-Type, Authorization");
  headers.set("cache-control", "public, max-age=5");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/ext/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        return proxy(`${LEGACY}/ext/${splat}${search}`, "GET", null);
      },
      POST: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        const body = await request.arrayBuffer();
        return proxy(`${LEGACY}/ext/${splat}${search}`, "POST", body);
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET, POST, OPTIONS",
            "access-control-allow-headers": "Content-Type, Authorization",
            "access-control-max-age": "86400",
          },
        }),
    },
  },
});