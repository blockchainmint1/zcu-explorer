import { createFileRoute } from "@tanstack/react-router";
const UPSTREAM = "https://mempool.zerochill.com";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "Content-Type, Authorization" } as const;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { ...CORS, "cache-control": "public, max-age=5" } });
const text = (body: string, status = 200) => new Response(body, { status, headers: { ...CORS, "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=5" } });
async function upstream(path: string) { const response = await fetch(`${UPSTREAM}${path}`, { headers: { accept: "application/json" } }); const contentType = response.headers.get("content-type") ?? ""; if (!contentType.includes("application/json")) return json({ error: "ZCU endpoint unavailable", path }, 501); return new Response(response.body, { status: response.status, headers: { ...CORS, "content-type": "application/json" } }); }
export const Route = createFileRoute("/ext/$")({ server: { handlers: {
  GET: async ({ params }) => { const parts = (params._splat ?? "").split("/").filter(Boolean); const method = parts[0] ?? ""; const arg = parts[1]; switch (method) {
    case "getaddress": if (!arg) return text("address required",400); return upstream(`/api/v1/address/${arg}`);
    case "getbalance": { if (!arg) return text("address required",400); const response = await fetch(`${UPSTREAM}/api/v1/address/${arg}`, { headers:{accept:"application/json"} }); if (!response.ok) return text("0"); const account = await response.json() as { balance?: string }; const wei = BigInt(account.balance ?? "0"); const whole = wei / 1_000_000_000_000_000_000n; const fraction = (wei % 1_000_000_000_000_000_000n).toString().padStart(18,"0").replace(/0+$/," ").trim(); return text(`${whole}${fraction ? `.${fraction}` : ""}`); }
    case "gettx": if (!arg) return text("txid required",400); return upstream(`/api/v1/tx/${arg}`);
    case "getlasttxs": case "getaddresstxs": return json({ error:"Transaction history is not exposed by the ZCU backend yet", method },501);
    case "getcurrentprice": return json({ error:"DEX market adapter not configured" },503);
    case "getnetworkpeers": case "getmoneysupply": case "getdistribution": return json({ error:"No truthful ZCU equivalent is exposed by the public backend", method },501);
    case "getbasicstats": case "getsummary": { const response=await fetch(`${UPSTREAM}/api/v1/blocks`,{headers:{accept:"application/json"}}); if(!response.ok)return json({error:"ZCU block feed unavailable"},502); const blocks=await response.json() as {number:number;difficulty:string;gasUsed:number;gasLimit:number;txCount:number}[]; const latest=blocks[0]; return json({blockcount:latest?.number??0,difficulty:latest?.difficulty??"0",gasUsed:latest?.gasUsed??0,gasLimit:latest?.gasLimit??0,recentTxCount:blocks.reduce((sum,block)=>sum+block.txCount,0),chain:"ZCU"}); }
    default: return json({ error:"Unknown legacy endpoint", method },404);
  } },
  OPTIONS: async () => new Response(null,{status:204,headers:{...CORS,"access-control-max-age":"86400"}}),
} } });
