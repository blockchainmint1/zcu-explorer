const CG = "https://api.coingecko.com/api/v3";

export interface MarketData {
  priceUsd: number;
  marketCapUsd: number;
  circulatingSupply: number;
  totalSupply: number | null;
  priceChange24h: number;
}

export async function getTxcMarketData(): Promise<MarketData> {
  const res = await fetch(
    `${CG}/coins/texitcoin?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`,
  );
  if (!res.ok) throw new Error(`coingecko ${res.status}`);
  const j = await res.json();
  const m = j.market_data ?? {};
  return {
    priceUsd: m.current_price?.usd ?? 0,
    marketCapUsd: m.market_cap?.usd ?? 0,
    circulatingSupply: m.circulating_supply ?? 0,
    totalSupply: m.total_supply ?? null,
    priceChange24h: m.price_change_percentage_24h ?? 0,
  };
}

export function formatUsd(n: number, opts: { compact?: boolean } = {}): string {
  if (opts.compact && n >= 1_000_000) {
    return `$${(n / 1_000_000).toFixed(2)}M`;
  }
  if (opts.compact && n >= 1_000) {
    return `$${(n / 1_000).toFixed(2)}k`;
  }
  if (n < 1) return `$${n.toFixed(6)}`;
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
}