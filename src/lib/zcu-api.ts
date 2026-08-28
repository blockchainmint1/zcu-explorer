const UPSTREAM = "https://mempool.zerochill.com";
const BASE = typeof window === "undefined" ? UPSTREAM : "";

export class ApiUnavailableError extends Error {
  constructor(message: string, public status = 503) {
    super(message);
    this.name = "ApiUnavailableError";
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { accept: "application/json" } });
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiUnavailableError("This ZCU data feed is not available yet.", 501);
  }
  const body = await res.json();
  if (!res.ok) {
    const message = typeof body === "object" && body && "error" in body
      ? String((body as { error: unknown }).error)
      : `${res.status} ${res.statusText}`;
    throw new ApiUnavailableError(message, res.status);
  }
  return body as T;
}

export interface ZcuBlock {
  number: number;
  hash: string;
  parentHash: string;
  timestamp: number;
  miner: string;
  difficulty: string;
  totalDifficulty: string;
  gasUsed: number;
  gasLimit: number;
  baseFeePerGas: string;
  size: number;
  txCount: number;
  nonce: string;
  extraData: string;
  stateRoot: string;
  transactions?: string[] | ZcuTransaction[];
}

export interface ZcuTransaction {
  hash?: string;
  txHash?: string;
  transactionHash?: string;
  blockHash?: string | null;
  blockNumber?: number | null;
  from?: string;
  to?: string | null;
  value?: string;
  gas?: string | number;
  gasLimit?: string | number;
  gasUsed?: string | number;
  gasPrice?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  nonce?: number | string;
  input?: string;
  status?: boolean | number | string;
  timestamp?: number;
}

export interface ZcuAddress {
  address: string;
  balance: string;
  nonce: number;
  isContract: boolean;
  codeSize: number;
  history: {
    available: boolean;
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    transactions: ZcuTransaction[];
  };
}

export interface ZcuMempool {
  pending: number;
  queued: number;
  txs: ZcuTransaction[];
  buckets: { minGwei: number; maxGwei: number | null; count: number; gasTotal: number }[];
}

export interface ZcuRichlistEntry {
  rank?: number;
  address: string;
  balance: string;
  percentage?: number;
  percent?: number;
  isContract?: boolean;
}

export interface ZcuRichlist {
  entries: ZcuRichlistEntry[];
  totalSupply?: string;
  indexedAt?: number;
  indexedBlock?: number;
}

export const api = {
  blocks: () => get<ZcuBlock[]>("/api/v1/blocks"),
  block: (hashOrNumber: string | number) => get<ZcuBlock>(`/api/v1/block/${hashOrNumber}`),
  tx: (hash: string) => get<ZcuTransaction>(`/api/v1/tx/${hash}`),
  address: (address: string) => get<ZcuAddress>(`/api/v1/address/${address}`),
  mempool: () => get<ZcuMempool>("/api/v1/mempool"),
  richlist: () => get<ZcuRichlist | ZcuRichlistEntry[]>("/api/v1/richlist"),
};

export function transactionHash(tx: ZcuTransaction): string {
  return tx.hash ?? tx.txHash ?? tx.transactionHash ?? "";
}

export function blockTransactions(block: ZcuBlock): ZcuTransaction[] {
  return (block.transactions ?? []).filter((tx): tx is ZcuTransaction => typeof tx !== "string");
}

export function blockTransactionHashes(block: ZcuBlock): string[] {
  return (block.transactions ?? []).map((tx) => typeof tx === "string" ? tx : transactionHash(tx)).filter(Boolean);
}

export function formatZcu(value: string | bigint | number | null | undefined, maximumFractionDigits = 6): string {
  if (value == null || value === "") return "—";
  try {
    const wei = typeof value === "bigint" ? value : BigInt(String(value));
    const negative = wei < 0n;
    const absolute = negative ? -wei : wei;
    const whole = absolute / 1_000_000_000_000_000_000n;
    const fraction = (absolute % 1_000_000_000_000_000_000n)
      .toString()
      .padStart(18, "0")
      .slice(0, maximumFractionDigits)
      .replace(/0+$/, "");
    return `${negative ? "-" : ""}${whole.toLocaleString()}${fraction ? `.${fraction}` : ""} ZCU`;
  } catch {
    return "—";
  }
}

export function formatGwei(value: string | number | null | undefined): string {
  if (value == null || value === "") return "—";
  const numeric = Number(value) / 1e9;
  return Number.isFinite(numeric) ? `${numeric.toLocaleString(undefined, { maximumFractionDigits: 4 })} Gwei` : "—";
}

export function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(2)} kB`;
  return `${(value / 1024 / 1024).toFixed(2)} MB`;
}

export function formatDifficulty(value: string | number): string {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2 }).format(number);
}

export function formatGasPercent(used: number, limit: number): string {
  return limit > 0 ? `${((used / limit) * 100).toFixed(2)}%` : "0.00%";
}

export function shortHash(value: string, head = 8, tail = 8): string {
  return value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export function timeAgo(unixSeconds: number): string {
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function averageBlockTime(blocks: ZcuBlock[]): number {
  if (blocks.length < 2) return 0;
  const ordered = [...blocks].sort((a, b) => b.number - a.number);
  const elapsed = ordered[0].timestamp - ordered[ordered.length - 1].timestamp;
  const intervals = Math.max(1, ordered[0].number - ordered[ordered.length - 1].number);
  return Math.max(0, elapsed / intervals);
}

export function minerName(extraData: string): string | null {
  if (!extraData?.startsWith("0x")) return null;
  try {
    const bytes = extraData.slice(2).match(/.{2}/g) ?? [];
    const ascii = bytes.map((hex) => String.fromCharCode(parseInt(hex, 16))).join("");
    const match = ascii.match(/[A-Za-z0-9][A-Za-z0-9._-]{2,24}\.(?:com|xyz|net|org)/i);
    return match?.[0] ?? null;
  } catch {
    return null;
  }
}
