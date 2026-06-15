const BASE = "https://api.mempool.texitcoin.org";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${path}`);
  const ct = res.headers.get("content-type") ?? "";
  return (ct.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}

export interface Block {
  id: string;
  height: number;
  version: number;
  timestamp: number;
  tx_count: number;
  size: number;
  weight: number;
  merkle_root: string;
  previousblockhash: string;
  mediantime: number;
  nonce: number;
  bits: number;
  difficulty: number;
  extras?: {
    pool?: { id: number; name: string; slug: string };
    reward?: number;
    totalFees?: number;
    avgFee?: number;
    medianFee?: number;
  };
}

export interface TxVin {
  txid: string;
  vout: number;
  prevout: TxVout | null;
  scriptsig: string;
  scriptsig_asm: string;
  is_coinbase: boolean;
  sequence: number;
}

export interface TxVout {
  scriptpubkey: string;
  scriptpubkey_asm: string;
  scriptpubkey_type: string;
  scriptpubkey_address?: string;
  value: number;
}

export interface Tx {
  txid: string;
  version: number;
  locktime: number;
  vin: TxVin[];
  vout: TxVout[];
  size: number;
  weight: number;
  fee: number;
  status: {
    confirmed: boolean;
    block_height?: number;
    block_hash?: string;
    block_time?: number;
  };
}

export interface AddressInfo {
  address: string;
  chain_stats: {
    funded_txo_count: number;
    funded_txo_sum: number;
    spent_txo_count: number;
    spent_txo_sum: number;
    tx_count: number;
  };
  mempool_stats: {
    funded_txo_count: number;
    funded_txo_sum: number;
    spent_txo_count: number;
    spent_txo_sum: number;
    tx_count: number;
  };
}

export interface RecommendedFees {
  fastestFee: number;
  halfHourFee: number;
  hourFee: number;
  economyFee: number;
  minimumFee: number;
}

export interface DifficultyAdjustment {
  progressPercent: number;
  difficultyChange: number;
  estimatedRetargetDate: number;
  remainingBlocks: number;
  remainingTime: number;
  previousRetarget: number;
  nextRetargetHeight: number;
  timeAvg: number;
  adjustedTimeAvg: number;
}

export interface HashrateResponse {
  hashrates: { timestamp: number; avgHashrate: number }[];
  difficulty: { timestamp: number; difficulty: number; height: number }[];
  currentHashrate: number;
  currentDifficulty: number;
}

export const api = {
  tipHeight: () => get<number>(`/api/v1/blocks/tip/height`),
  blocks: (startHeight?: number) =>
    get<Block[]>(startHeight != null ? `/api/v1/blocks/${startHeight}` : `/api/v1/blocks`),
  block: (hash: string) => get<Block>(`/api/v1/block/${hash}`),
  blockTxids: (hash: string) => get<string[]>(`/api/v1/block/${hash}/txids`),
  blockHashByHeight: (height: number) =>
    get<string>(`/api/v1/block-height/${height}`),
  tx: (txid: string) => get<Tx>(`/api/v1/tx/${txid}`),
  address: (address: string) => get<AddressInfo>(`/api/v1/address/${address}`),
  addressTxs: (address: string) => get<Tx[]>(`/api/v1/address/${address}/txs`),
  fees: () => get<RecommendedFees>(`/api/v1/fees/recommended`),
  hashrate3d: () => get<HashrateResponse>(`/api/v1/mining/hashrate/3d`),
  difficultyAdjustment: () =>
    get<DifficultyAdjustment>(`/api/v1/difficulty-adjustment`),
  mempool: () => get<MempoolInfo>(`/api/v1/mempool`),
  mempoolStats2h: () => get<MempoolStatPoint[]>(`/api/v1/statistics/2h`),
  rewardStats: (n = 100) =>
    get<RewardStats>(`/api/v1/mining/reward-stats/${n}`),
};

export interface MempoolInfo {
  count: number;
  vsize: number;
  total_fee: number | null;
  fee_histogram: [number, number][];
}

export interface MempoolStatPoint {
  added: number;
  count: number;
  vbytes_per_second: number;
  mempool_byte_weight: number;
  total_fee: number;
  min_fee: number;
  vsizes: number[];
}

export interface RewardStats {
  startBlock: number;
  endBlock: number;
  totalReward: string;
  totalFee: string;
  totalTx: string;
}

// ============================================================
// Legacy explorer (proxied via /api/legacy/* to bypass CORS).
// Provides: connection count, network hashrate, money supply,
// peer list with geo, and large-movement transactions.
// ============================================================

async function legacyGet<T>(path: string): Promise<T> {
  const res = await fetch(`/api/legacy/${path}`);
  if (!res.ok) throw new Error(`legacy ${res.status} ${path}`);
  const ct = res.headers.get("content-type") ?? "";
  return (ct.includes("application/json") ? res.json() : res.text().then((t) => {
    const n = Number(t);
    return Number.isFinite(n) ? n : t;
  })) as Promise<T>;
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

export const legacy = {
  connectionCount: () => legacyGet<number>("api/getconnectioncount"),
  networkHashps: () => legacyGet<number>("api/getnetworkhashps"),
  moneySupply: () => legacyGet<number>("ext/getmoneysupply"),
  peers: () => legacyGet<LegacyPeer[]>("ext/getnetworkpeers"),
  lastTxsOver: (minTxc = 5000, count = 50) =>
    legacyGet<LegacyMovement[]>(`ext/getlasttxs/0/${minTxc}/${count}`),
};

// ----- formatters -----

export function formatSats(sats: number): string {
  const txc = sats / 1e8;
  return `${txc.toLocaleString(undefined, { maximumFractionDigits: 8 })} TXC`;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(2)} kB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function formatHashrate(hps: number): string {
  const units = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"];
  let i = 0;
  let v = hps;
  while (v >= 1000 && i < units.length - 1) {
    v /= 1000;
    i++;
  }
  return `${v.toFixed(2)} ${units[i]}`;
}

export function formatDifficulty(d: number): string {
  if (d >= 1e12) return `${(d / 1e12).toFixed(2)} T`;
  if (d >= 1e9) return `${(d / 1e9).toFixed(2)} G`;
  if (d >= 1e6) return `${(d / 1e6).toFixed(2)} M`;
  if (d >= 1e3) return `${(d / 1e3).toFixed(2)} k`;
  return d.toFixed(2);
}

export function timeAgo(unixSeconds: number): string {
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) {
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    return `${h}h ${m}m ago`;
  }
  return `${Math.floor(diff / 86400)}d ago`;
}

export function shortHash(h: string, head = 8, tail = 8): string {
  if (h.length <= head + tail + 1) return h;
  return `${h.slice(0, head)}…${h.slice(-tail)}`;
}