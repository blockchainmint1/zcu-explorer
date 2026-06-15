import { createServerFn } from "@tanstack/react-start";

const UPSTREAM = "https://explorer.texitcoin.org";

async function fetchText(path: string): Promise<string> {
  const res = await fetch(`${UPSTREAM}/${path}`, {
    headers: { accept: "application/json,text/plain,*/*" },
  });
  if (!res.ok) throw new Error(`legacy ${res.status} ${path}`);
  return res.text();
}

async function fetchJson<T>(path: string): Promise<T> {
  return JSON.parse(await fetchText(path)) as T;
}

export interface LegacyPeer {
  createdAt: string;
  address: string;
  port: string;
  protocol: string;
  version: string;
  country: string;
  country_code: string;
}

export interface LegacyMovement {
  blockindex: number;
  blockhash: string;
  txid: string;
  recipients: number;
  amount: number;
  timestamp: number;
}

export interface RichlistEntry {
  rank: number;
  address: string;
  balance: number;
  percent: number;
}

export const getConnectionCount = createServerFn({ method: "GET" }).handler(
  async () => Number(await fetchText("api/getconnectioncount")) || 0,
);

export const getNetworkHashps = createServerFn({ method: "GET" }).handler(
  async () => Number(await fetchText("api/getnetworkhashps")) || 0,
);

export const getMoneySupply = createServerFn({ method: "GET" }).handler(
  async () => Number(await fetchText("ext/getmoneysupply")) || 0,
);

export const getNetworkPeers = createServerFn({ method: "GET" }).handler(
  async () => fetchJson<LegacyPeer[]>("ext/getnetworkpeers"),
);

export const getLargeMovements = createServerFn({ method: "GET" })
  .inputValidator((input: { min?: number; count?: number } | undefined) => ({
    min: Math.max(1, input?.min ?? 5000),
    count: Math.min(200, Math.max(1, input?.count ?? 50)),
  }))
  .handler(async ({ data }) =>
    fetchJson<LegacyMovement[]>(
      `ext/getlasttxs/0/${data.min}/${data.count}`,
    ),
  );

interface UpstreamRichlist {
  computed_at: number;
  indexed_tip: number;
  total_entries: number;
  entries: { address: string; balance: number; utxo_count: number }[];
}

export const getRichlist = createServerFn({ method: "GET" })
  .inputValidator((input: { count?: number } | undefined) => ({
    count: Math.min(500, Math.max(1, input?.count ?? 100)),
  }))
  .handler(async ({ data }): Promise<{
    entries: RichlistEntry[];
    source: string;
    supplySats: number;
    indexedTip: number;
  }> => {
    const res = await fetch(
      `https://api.mempool.texitcoin.org/api/address/_richlist?limit=${data.count}`,
      { headers: { accept: "application/json" } },
    );
    if (!res.ok) return { entries: [], source: "none", supplySats: 0, indexedTip: 0 };
    const snap = (await res.json()) as UpstreamRichlist;
    // Authoritative circulating supply from the legacy explorer (TXC).
    let supplyTxc = 0;
    try {
      supplyTxc = Number(await fetchText("ext/getmoneysupply")) || 0;
    } catch {
      supplyTxc = 0;
    }
    // Fallback: sum of returned balances if supply lookup fails (will under-report).
    const supplySats =
      supplyTxc > 0
        ? Math.round(supplyTxc * 1e8)
        : snap.entries.reduce((acc, e) => acc + e.balance, 0);
    const entries: RichlistEntry[] = snap.entries.map((e, idx) => ({
      rank: idx + 1,
      address: e.address,
      balance: e.balance,
      percent: supplySats > 0 ? (e.balance / supplySats) * 100 : 0,
    }));
    return { entries, source: "indexer", supplySats, indexedTip: snap.indexed_tip };
  });
