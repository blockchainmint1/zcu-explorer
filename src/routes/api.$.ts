import { createFileRoute } from "@tanstack/react-router";

const NEW_API = "https://api.mempool.texitcoin.org";
const LEGACY = "https://explorer.texitcoin.org";

// Iquidus legacy API paths we mirror so external callers pointed at the
// old explorer keep working when it goes away.
const LEGACY_PATHS = new Set([
  "getdifficulty",
  "getconnectioncount",
  "getblockcount",
  "getblockhash",
  "getblock",
  "getrawtransaction",
  "getmaxmoney",
  "getmoneysupply",
  "getdistribution",
  "getaddress",
  "getbalance",
  "getlasttxs",
  "getcurrentprice",
  "getbasicstats",
  "getnetworkhashps",
  "getnetworkpeers",
]);

function isLegacyPath(splat: string): boolean {
  const first = splat.split(/[/?]/)[0] ?? "";
  return LEGACY_PATHS.has(first);
}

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

function corsPreflight() {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type, Authorization",
      "access-control-max-age": "86400",
    },
  });
}

function targetFor(splat: string): string {
  const base = isLegacyPath(splat) ? LEGACY : NEW_API;
  return `${base}/api/${splat}`;
}

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        return proxy(`${targetFor(splat)}${search}`, "GET", null);
      },
      POST: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        const body = await request.arrayBuffer();
        return proxy(`${targetFor(splat)}${search}`, "POST", body);
      },
      OPTIONS: async () => corsPreflight(),
    },
  },
});