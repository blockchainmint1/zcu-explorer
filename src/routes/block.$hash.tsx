import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { api, formatBytes, timeAgo, shortHash } from "@/lib/txc-api";
import { HashLink } from "@/components/HashLink";

const blockQO = (hash: string) =>
  queryOptions({ queryKey: ["block", hash], queryFn: () => api.block(hash) });
const txidsQO = (hash: string) =>
  queryOptions({
    queryKey: ["block-txids", hash],
    queryFn: () => api.blockTxids(hash),
  });

export const Route = createFileRoute("/block/$hash")({
  head: ({ params }) => ({
    meta: [
      { title: `Block ${shortHash(params.hash)} — TXC Explorer` },
      {
        name: "description",
        content: `TEXITcoin block ${params.hash} — full block details, transactions, and metadata.`,
      },
    ],
  }),
  loader: ({ params, context: { queryClient } }) => {
    queryClient.ensureQueryData(blockQO(params.hash));
    queryClient.prefetchQuery(txidsQO(params.hash));
  },
  component: BlockPage,
});

function BlockPage() {
  const { hash } = Route.useParams();
  const block = useSuspenseQuery(blockQO(hash)).data;
  const txids = useQuery(txidsQO(hash)).data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="label-eyebrow">Block</span>
        <h1 className="text-3xl font-semibold font-mono">
          <span className="text-primary">#{block.height.toLocaleString()}</span>
        </h1>
        <p className="font-mono text-xs text-muted-foreground break-all">
          {block.id}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <Field label="Timestamp">
          {new Date(block.timestamp * 1000).toUTCString()}
          <div className="text-xs text-muted-foreground">
            {timeAgo(block.timestamp)}
          </div>
        </Field>
        <Field label="Transactions">{block.tx_count}</Field>
        <Field label="Size">{formatBytes(block.size)}</Field>
        <Field label="Weight">{block.weight.toLocaleString()} WU</Field>
        <Field label="Difficulty">{block.difficulty.toLocaleString()}</Field>
        <Field label="Nonce">{block.nonce}</Field>
        <Field label="Version">{block.version}</Field>
        <Field label="Bits">{block.bits}</Field>
        <Field label="Median time">
          {new Date(block.mediantime * 1000).toUTCString()}
        </Field>
        <Field label="Merkle root" wide>
          <span className="font-mono break-all">{block.merkle_root}</span>
        </Field>
        <Field label="Previous block" wide>
          <HashLink hash={block.previousblockhash} kind="block" full />
        </Field>
        {block.extras?.pool && (
          <Field label="Pool">{block.extras.pool.name}</Field>
        )}
      </div>

      <div className="flex gap-3 text-sm">
        <Link
          to="/block/$hash"
          params={{ hash: block.previousblockhash }}
          className="border border-border bg-card px-3 py-2 hover:border-primary font-mono"
        >
          ← Prev block
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className="label-eyebrow">
          Transactions {txids ? `(${txids.length})` : ""}
        </h2>
        <div className="border border-border bg-card divide-y divide-border">
          {!txids && (
            <div className="px-4 py-6 text-sm text-muted-foreground">
              Loading transactions…
            </div>
          )}
          {txids?.slice(0, 50).map((txid) => (
            <div key={txid} className="px-4 py-2.5">
              <HashLink hash={txid} kind="tx" head={16} tail={16} />
            </div>
          ))}
          {txids && txids.length > 50 && (
            <div className="px-4 py-3 text-xs text-muted-foreground">
              Showing first 50 of {txids.length}.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`border border-border bg-card p-4 flex flex-col gap-1 ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}
    >
      <span className="label-eyebrow">{label}</span>
      <div className="font-mono text-sm">{children}</div>
    </div>
  );
}