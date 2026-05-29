import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { api, formatSats, shortHash, timeAgo } from "@/lib/txc-api";
import { HashLink } from "@/components/HashLink";

const addrQO = (address: string) =>
  queryOptions({
    queryKey: ["address", address],
    queryFn: () => api.address(address),
  });
const addrTxsQO = (address: string) =>
  queryOptions({
    queryKey: ["address-txs", address],
    queryFn: () => api.addressTxs(address),
  });

export const Route = createFileRoute("/address/$address")({
  head: ({ params }) => ({
    meta: [
      { title: `Address ${shortHash(params.address, 6, 6)} — TXC Explorer` },
      {
        name: "description",
        content: `TEXITcoin address ${params.address} — balance, transaction count, and recent history.`,
      },
    ],
  }),
  loader: ({ params, context: { queryClient } }) => {
    queryClient.ensureQueryData(addrQO(params.address));
    queryClient.prefetchQuery(addrTxsQO(params.address));
  },
  component: AddressPage,
});

function AddressPage() {
  const { address } = Route.useParams();
  const info = useSuspenseQuery(addrQO(address)).data;
  const txs = useQuery(addrTxsQO(address)).data;

  const confirmedBalance =
    info.chain_stats.funded_txo_sum - info.chain_stats.spent_txo_sum;
  const mempoolBalance =
    info.mempool_stats.funded_txo_sum - info.mempool_stats.spent_txo_sum;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="label-eyebrow">Address</span>
        <h1 className="font-mono text-lg sm:text-xl break-all text-primary">
          {address}
        </h1>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Field label="Balance">{formatSats(confirmedBalance)}</Field>
        <Field label="Unconfirmed">{formatSats(mempoolBalance)}</Field>
        <Field label="Total received">
          {formatSats(info.chain_stats.funded_txo_sum)}
        </Field>
        <Field label="Total sent">
          {formatSats(info.chain_stats.spent_txo_sum)}
        </Field>
        <Field label="Tx count">{info.chain_stats.tx_count}</Field>
        <Field label="Funded outputs">{info.chain_stats.funded_txo_count}</Field>
        <Field label="Spent outputs">{info.chain_stats.spent_txo_count}</Field>
        <Field label="Mempool txs">{info.mempool_stats.tx_count}</Field>
      </div>

      <section className="space-y-3">
        <h2 className="label-eyebrow">Recent transactions</h2>
        <div className="border border-border bg-card divide-y divide-border">
          {!txs && (
            <div className="px-4 py-6 text-sm text-muted-foreground">
              Loading…
            </div>
          )}
          {txs?.length === 0 && (
            <div className="px-4 py-6 text-sm text-muted-foreground">
              No transactions.
            </div>
          )}
          {txs?.map((tx) => (
            <div
              key={tx.txid}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
            >
              <HashLink hash={tx.txid} kind="tx" head={14} tail={10} />
              <div className="flex gap-4 text-xs text-muted-foreground font-mono">
                <span>
                  {tx.status.confirmed
                    ? `#${tx.status.block_height?.toLocaleString()}`
                    : "unconfirmed"}
                </span>
                {tx.status.block_time && (
                  <span>{timeAgo(tx.status.block_time)}</span>
                )}
                <span>fee {formatSats(tx.fee)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border border-border bg-card p-4 flex flex-col gap-1">
      <span className="label-eyebrow">{label}</span>
      <div className="font-mono text-sm">{children}</div>
    </div>
  );
}