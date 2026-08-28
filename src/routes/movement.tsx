import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
export const Route = createFileRoute("/movement")({ head: () => ({ meta: [
  { title: "ZCU Movement — Large Transfers" }, { name: "description", content: "Monitor significant Zero Chill Units transfers and protocol movement." },
  { property: "og:title", content: "ZCU Large Transfers" }, { property: "og:description", content: "Large-transfer monitoring for Zero Chill Units." },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
] }), component: MovementPage });
function MovementPage() { return <div className="mx-auto max-w-6xl space-y-8 px-4 py-10"><header><span className="label-eyebrow">Movement monitor</span><h1 className="text-4xl font-extrabold uppercase italic">Large transfers</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">High-value native ZCU movements, sorted newest first.</p></header><div className="border border-primary/30 bg-primary/5 p-8"><Activity className="size-5 text-primary"/><div className="mt-4 font-mono text-xs font-bold uppercase text-primary">History feed pending</div><p className="mt-2 max-w-2xl text-sm text-muted-foreground">The public backend currently reports account balances and live mempool activity, but not indexed transfer history. Large-movement detection will activate when transaction history is exposed; no transfers are fabricated in the meantime.</p></div></div>; }
