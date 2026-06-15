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

// Approximate circulating supply (in sats) from a Bitcoin-style halving schedule:
// 50 TXC subsidy, halving every 210,000 blocks.
function circulatingSatsAtHeight(height: number): number {
  const HALVING = 210_000;
  let subsidy = 50;
  let totalTxc = 0;
  let remaining = height;
  while (remaining > 0 && subsidy > 1e-8) {
    const take = Math.min(remaining, HALVING);
    totalTxc += take * subsidy;
    remaining -= take;
    subsidy /= 2;
  }
  return Math.round(totalTxc * 1e8);
}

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
    const supplySats = circulatingSatsAtHeight(snap.indexed_tip);
    const entries: RichlistEntry[] = snap.entries.map((e, idx) => ({
      rank: idx + 1,
      address: e.address,
      balance: e.balance,
      percent: supplySats > 0 ? (e.balance / supplySats) * 100 : 0,
    }));
    return { entries, source: "indexer", supplySats, indexedTip: snap.indexed_tip };
  });
