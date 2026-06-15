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