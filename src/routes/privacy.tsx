import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — ZCU Explorer" },
      {
        name: "description",
        content: "How the Zero Chill Units explorer handles searches and public protocol data.",
      },
      { property: "og:title", content: "ZCU Explorer Privacy" },
      { property: "og:description", content: "Privacy details for the Zero Chill Units explorer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});
function PrivacyPage() {
  return (
    <Legal title="Privacy">
      <p>
        ZCU Explorer presents public Zero Chill Units protocol data without user accounts,
        advertising profiles, or sale of personal information.
      </p>
      <H>Infrastructure logs</H>
      <p>
        Hosting and security providers may retain ordinary request metadata such as IP address,
        browser type, timestamp, and requested URL to operate the service and prevent abuse.
      </p>
      <H>Protocol queries</H>
      <p>
        Block, transaction, account, and mempool requests are sent to{" "}
        <span className="font-mono">mempool.zerochill.com</span>. Searches are public-chain
        identifiers and may appear in infrastructure logs.
      </p>
      <H>Fonts</H>
      <p>
        This site loads Barlow, Barlow Condensed, and JetBrains Mono through Google Fonts at
        fonts.googleapis.com and fonts.gstatic.com. Your browser contacts Google to obtain the
        stylesheets and font files, which exposes your IP address and ordinary browser request
        information to Google. The explorer does not send your wallet keys or balances as part of
        those font requests.
      </p>
      <H>Local preferences</H>
      <p>
        The light or dark appearance preference is stored locally in your browser. It is not used to
        identify you.
      </p>
      <H>Market data</H>
      <p>
        When enabled, market information will be fetched from a disclosed decentralized exchange
        data source. No centralized market aggregator is used.
      </p>
    </Legal>
  );
}
function Legal({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <header>
        <span className="label-eyebrow">Legal protocol</span>
        <h1 className="text-4xl font-extrabold uppercase italic">{title}</h1>
        <p className="mt-1 font-mono text-[10px] uppercase text-muted-foreground">
          Updated November 29, 2026
        </p>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 text-lg font-bold uppercase text-foreground">{children}</h2>;
}
