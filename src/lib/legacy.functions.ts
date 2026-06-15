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