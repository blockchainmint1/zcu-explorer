import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — ZCU Explorer" },
      { name: "description", content: "Terms of use for the Zero Chill Units explorer." },
      { property: "og:title", content: "ZCU Explorer Terms" },
      {
        property: "og:description",
        content: "Terms for using the Zero Chill Units explorer and API.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});
function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <header>
        <span className="label-eyebrow">Legal protocol</span>
        <h1 className="text-4xl font-extrabold uppercase italic">Terms</h1>
        <p className="mt-1 font-mono text-[10px] uppercase text-muted-foreground">
          Updated August 28, 2026
        </p>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          ZCU Explorer is provided for informational purposes and displays public Zero Chill Units
          network data.
        </p>
        <H>Not financial advice</H>
        <p>
          Nothing shown here is investment, financial, legal, or tax advice. DEX prices and
          liquidity may be delayed, incomplete, volatile, or unavailable. Verify important
          information independently.
        </p>
        <H>No warranty</H>
        <p>
          The explorer is provided “as is” without guarantees of uptime, completeness, or accuracy.
          Your own node or wallet is the authority for protocol-critical decisions.
        </p>
        <H>Acceptable use</H>
        <p>
          Do not abuse, overload, scrape destructively, or attempt to disrupt the explorer or
          upstream services. High-volume consumers should cache responses and coordinate access.
        </p>
        <H>Trademarks</H>
        <p>
          Zero Chill™, Zero Chill Units, associated names, artwork, and marks belong to their
          respective owners. Third-party names remain the property of their owners.
        </p>
      </div>
    </div>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 text-lg font-bold uppercase text-foreground">{children}</h2>;
}
