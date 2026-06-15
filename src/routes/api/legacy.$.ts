import { createFileRoute } from "@tanstack/react-router";

// Proxy a small allow-list of legacy explorer endpoints.
// The legacy site (explorer.texitcoin.org) doesn't send CORS headers,
// so we fetch server-side and re-emit with permissive CORS.
const ALLOW = [
  /^api\/getdifficulty$/,
  /^api\/getconnectioncount$/,
  /^api\/getblockcount$/,
  /^api\/getnetworkhashps$/,
  /^ext\/getmoneysupply$/,
  /^ext\/getnetworkpeers$/,
  /^ext\/getlasttxs\/\d+\/\d+(\/\d+)?$/,
];

const UPSTREAM = "https://explorer.texitcoin.org";

async function handle({ params }: { params: { _splat?: string } }) {
  const path = params._splat ?? "";
  if (!ALLOW.some((re) => re.test(path))) {
    return new Response("forbidden", { status: 403 });
  }
  const upstream = await fetch(`${UPSTREAM}/${path}`, {
    headers: { accept: "application/json,text/plain,*/*" },
  });
  const body = await upstream.text();
  const ct = upstream.headers.get("content-type") ?? "text/plain";
  return new Response(body, {
    status: upstream.status,
    headers: {
      "content-type": ct,
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=15",
    },
  });
}

export const Route = createFileRoute("/api/legacy/$")({
  server: {
    handlers: {
      GET: handle,
      OPTIONS: () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET, OPTIONS",
          },
        }),
    },
  },
});