import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api")({
  head: () => ({
    meta: [
      { title: "API — TXC Explorer" },
      {
        name: "description",
        content:
          "Public REST API endpoints for TEXITcoin network data — blocks, transactions, mempool, fees, and difficulty.",
      },
      { property: "og:title", content: "TEXITcoin Explorer API" },
      {
        property: "og:description",
        content:
          "Public REST endpoints for TEXITcoin: blocks, transactions, mempool, fees.",
      },
    ],
  }),
  component: ApiPage,
});

type Group = {
  title: string;
  description: string;
  endpoints: { method: "GET"; path: string; description: string; example?: string }[];
};

const BASE = "https://api.mempool.texitcoin.org";

const groups: Group[] = [
  {
    title: "Blocks",
    description: "Read block data, by height or hash.",
    endpoints: [
      { method: "GET", path: "/api/v1/blocks/tip/height", description: "Current chain tip height." },
      { method: "GET", path: "/api/v1/blocks/tip/hash", description: "Current chain tip hash." },
      { method: "GET", path: "/api/v1/blocks", description: "Latest 10 confirmed blocks." },
      { method: "GET", path: "/api/v1/blocks/{startHeight}", description: "10 blocks starting at height." },
      { method: "GET", path: "/api/v1/block/{hash}", description: "Block details by hash." },
      { method: "GET", path: "/api/v1/block/{hash}/txids", description: "All txids in a block." },
      { method: "GET", path: "/api/v1/block-height/{height}", description: "Block hash for a given height." },
    ],
  },
  {
    title: "Transactions",
    description: "Inspect any confirmed or pending transaction.",
    endpoints: [
      { method: "GET", path: "/api/v1/tx/{txid}", description: "Decoded transaction with status." },
    ],
  },
  {
    title: "Mempool & fees",
    description: "What's pending right now and what to pay.",
    endpoints: [
      { method: "GET", path: "/api/v1/mempool", description: "Pending tx count, vsize, total fee." },
      { method: "GET", path: "/api/v1/fees/recommended", description: "Suggested sat/vB rates." },
      { method: "GET", path: "/api/v1/statistics/2h", description: "Mempool history, last 2 hours." },
    ],
  },
  {
    title: "Mining",
    description: "Difficulty and rewards.",
    endpoints: [
      { method: "GET", path: "/api/v1/difficulty-adjustment", description: "Next retarget projection." },
      { method: "GET", path: "/api/v1/mining/hashrate/3d", description: "3-day hashrate & difficulty series." },
      { method: "GET", path: "/api/v1/mining/reward-stats/{n}", description: "Reward stats over last N blocks." },
    ],
  },
];

function ApiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="label-eyebrow">Developers</span>
        <h1 className="text-3xl font-semibold tracking-tight">Public API</h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          The TEXITcoin mempool node speaks an Esplora / mempool.space-compatible
          REST API. Everything is open, no key required, CORS is wide open.
        </p>
      </div>

      <div className="border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label-eyebrow">Base URL</div>
          <code className="font-mono text-sm text-primary">{BASE}</code>
        </div>
        <a
          href="https://texitcoin.org/build"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground underline"
        >
          More on texitcoin.org/build →
        </a>
      </div>

      {groups.map((g) => (
        <section key={g.title} className="space-y-3">
          <div>
            <h2 className="label-eyebrow">{g.title}</h2>
            <p className="text-xs text-muted-foreground">{g.description}</p>
          </div>
          <div className="border border-border bg-card divide-y divide-border">
            {g.endpoints.map((e) => (
              <div
                key={e.path}
                className="px-4 py-3 flex flex-wrap items-center gap-3"
              >
                <span className="text-[10px] tracking-widest text-primary font-mono">
                  {e.method}
                </span>
                <a
                  href={`${BASE}${e.path.replace(/\{[^}]+\}/g, (m) => m)}`}
                  className="font-mono text-sm hover:text-primary"
                  target="_blank"
                  rel="noreferrer"
                >
                  {e.path}
                </a>
                <span className="text-xs text-muted-foreground ml-auto">
                  {e.description}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="space-y-2">
        <h2 className="label-eyebrow">Notes</h2>
        <ul className="text-xs text-muted-foreground list-disc pl-5 space-y-1">
          <li>
            Address indexing is not enabled on the current node, so{" "}
            <span className="font-mono">/address/...</span> endpoints return 405.
          </li>
          <li>
            Hashrate series may take a few days to fill in on a freshly-started
            mempool node.
          </li>
          <li>
            Be a good citizen: cache responses where you can. Polling intervals
            of 10–30 seconds are plenty.
          </li>
        </ul>
      </section>
    </div>
  );
}