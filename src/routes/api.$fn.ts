import { createFileRoute } from "@tanstack/react-router";
const UPSTREAM = "https://mempool.zerochill.com";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "Content-Type, Authorization" } as const;
const text = (body: string, status = 200) => new Response(body, { status, headers: { ...CORS, "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=5" } });
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { ...CORS, "cache-control": "public, max-age=5" } });
async function latestBlock() { const response = await fetch(`${UPSTREAM}/api/v1/blocks`, { headers: { accept: "application/json" } }); if (!response.ok) throw new Error("ZCU block feed unavailable"); const blocks = await response.json() as { number: number; hash: string; difficulty: string }[]; if (!blocks[0]) throw new Error("No ZCU blocks available"); return blocks[0]; }
export const Route = createFileRoute("/api/$fn")({ server: { handlers: {
  GET: async ({ request, params }) => { const query = new URL(request.url).searchParams; try { switch (params.fn) {
    case "getblockcount": return text(String((await latestBlock()).number));
    case "getdifficulty": return text(String((await latestBlock()).difficulty));
    case "getblockhash": { const height = Number(query.get("index")); if (!Number.isInteger(height) || height < 0) return text("index required", 400); const response = await fetch(`${UPSTREAM}/api/v1/block/${height}`, { headers: { accept: "application/json" } }); if (!response.ok) return text("block not found", 404); const block = await response.json() as { hash: string }; return text(block.hash); }
    case "getblock": { const hash = query.get("hash"); if (!hash) return text("hash required", 400); const response = await fetch(`${UPSTREAM}/api/v1/block/${hash}`, { headers: { accept: "application/json" } }); return new Response(response.body, { status: response.status, headers: { ...CORS, "content-type": "application/json" } }); }
    case "getrawtransaction": { const hash = query.get("txid"); if (!hash) return text("txid required", 400); const response = await fetch(`${UPSTREAM}/api/v1/tx/${hash}`, { headers: { accept: "application/json" } }); return new Response(response.body, { status: response.status, headers: { ...CORS, "content-type": "application/json" } }); }
    case "getconnectioncount": case "getnetworkhashps": case "getmoneysupply": case "getmaxmoney": case "getmasternodecount": return json({ error: "No truthful ZCU equivalent is exposed by the public backend", legacyMethod: params.fn }, 501);
    case "getvotelist": return json([]);
    default: return json({ error: "Unknown API method", method: params.fn }, 404);
  } } catch (error) { return json({ error: error instanceof Error ? error.message : "ZCU API error" }, 502); } },
  OPTIONS: async () => new Response(null, { status: 204, headers: { ...CORS, "access-control-max-age": "86400" } }),
} } });
