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
  const priceUsd = m.current_price?.usd ?? 0;
  const totalSupply = m.total_supply ?? null;
  let circulatingSupply = m.circulating_supply ?? 0;
  // CoinGecko doesn't track circulating supply for TXC — fall back to total supply
  // so we can show a usable market cap rather than $0.
  if (!circulatingSupply && totalSupply) circulatingSupply = totalSupply;
  let marketCapUsd = m.market_cap?.usd ?? 0;
  if (!marketCapUsd && circulatingSupply && priceUsd) {
    marketCapUsd = priceUsd * circulatingSupply;
  }
  return {
    priceUsd,
    marketCapUsd,
    circulatingSupply,
    totalSupply,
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