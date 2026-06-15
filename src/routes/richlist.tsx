import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getRichlist } from "@/lib/legacy.functions";
import { formatSats } from "@/lib/txc-api";

const richlistQO = queryOptions({
  queryKey: ["legacy", "richlist", 100],
  queryFn: () => getRichlist({ data: { count: 100 } }),
  refetchInterval: 300_000,
  retry: 1,
});

export const Route = createFileRoute("/richlist")({
  head: () => ({
    meta: [
      { title: "Richlist — TXC Explorer" },
      {
        name: "description",
        content: "Top 100 richest TEXITcoin (TXC) addresses by balance.",
      },
    ],
  }),
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(richlistQO);
  },
  component: RichlistPage,
});

function RichlistPage() {
  const { data } = useSuspenseQuery(richlistQO);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="label-eyebrow">Top 100</span>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Richlist
        </h1>
        <p className="text-muted-foreground text-sm max-w-xl">
          The richest TEXITcoin addresses ranked by confirmed on-chain balance.
        </p>
      </div>

      {data.entries.length === 0 ? (
        <ComingSoon />
      ) : (
        <div className="border border-border bg-card overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs text-muted-foreground border-b border-border bg-secondary/40">
            <div className="col-span-1 text-center">#</div>
            <div className="col-span-6">Address</div>
            <div className="col-span-3 text-right">Balance</div>
            <div className="col-span-2 text-right">Supply %</div>
          </div>
          {data.entries.map((e) => (
            <div
              key={e.address}
              className="grid grid-cols-12 gap-2 px-4 py-2.5 text-sm border-b border-border last:border-b-0 hover:bg-secondary/30"
            >
              <div className="col-span-1 text-center font-mono text-muted-foreground">
                {e.rank}
              </div>
              <div className="col-span-6 truncate font-mono">
                <Link
                  to="/address/$address"
                  params={{ address: e.address }}
                  className="text-primary hover:underline"
                >
                  {e.address}
                </Link>
              </div>
              <div className="col-span-3 text-right font-mono">
                {formatSats(e.balance)}
              </div>
              <div className="col-span-2 text-right font-mono text-muted-foreground">
                {e.percent.toFixed(4)}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ComingSoon() {
  return (
    <div className="border border-border bg-card p-10 text-center space-y-4">
      <div className="text-5xl">🏗️</div>
      <h2 className="text-xl font-semibold tracking-tight">Richlist indexing in progress</h2>
      <p className="text-muted-foreground text-sm max-w-md mx-auto">
        Building a top-100 address index requires scanning the full UTXO set. 
        This page will auto-populate once the upstream richlist data source is available.
      </p>
      <p className="text-xs text-muted-foreground/60 font-mono">
        Data source: explorer.texitcoin.org (currently unavailable)
      </p>
    </div>
  );
}
