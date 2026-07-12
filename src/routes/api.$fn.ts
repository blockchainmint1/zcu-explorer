import { createFileRoute } from "@tanstack/react-router";

const LEGACY = "https://explorer.texitcoin.org";

// Mirror the legacy Iquidus /api/<fn> surface used by the old explorer at
// explorer.texitcoin.org. Anything not in this allowlist falls through as a
// 404 so it doesn't shadow future page routes.
const LEGACY_FNS = new Set([
  "getdifficulty",
  "getconnectioncount",
  "getblockcount",
  "getblockhash",
  "getblock",
  "getrawtransaction",
  "getmaxmoney",
  "getmoneysupply",
  "getnetworkhashps",
  "getvotelist",
  "getmasternodecount",
]);

async function proxy(url: string, method: string, body: BodyInit | null) {
  const upstream = await fetch(url, { method, body });
  const headers = new Headers();
  const ct = upstream.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET, OPTIONS");
  headers.set("cache-control", "public, max-age=5");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/api/$fn")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!LEGACY_FNS.has(params.fn)) {
          return new Response("Not found", { status: 404 });
        }
        const search = new URL(request.url).search;
        return proxy(`${LEGACY}/api/${params.fn}${search}`, "GET", null);
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET, OPTIONS",
            "access-control-allow-headers": "Content-Type, Authorization",
            "access-control-max-age": "86400",
          },
        }),
    },
  },
});