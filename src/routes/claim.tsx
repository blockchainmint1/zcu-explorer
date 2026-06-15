import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { HashLink } from "@/components/HashLink";

export const Route = createFileRoute("/claim")({
  head: () => ({
    meta: [
      { title: "Claim Address — TXC Explorer" },
      {
        name: "description",
        content: "Verify ownership of a TEXITcoin address by signing a message.",
      },
    ],
  }),
  component: ClaimPage,
});

function ClaimPage() {
  const [address, setAddress] = useState("");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <span className="label-eyebrow">Verify</span>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Claim Address
        </h1>
        <p className="text-muted-foreground text-sm max-w-xl">
          Prove ownership of a TEXITcoin address by signing a verification
          message with your wallet.
        </p>
      </div>

      <div className="border border-border bg-card p-6 space-y-4">
        <label className="block text-sm font-medium">Address to claim</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter TXC address..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <Link
            to="/address/$address"
            params={{ address: address.trim() || "_" }}
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 shrink-0"
          >
            Lookup
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          Enter an address to view its details. Full claim verification with
          message signing is coming soon.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="label-eyebrow">How it works</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <StepCard
            step="1"
            title="Generate message"
            desc="Create a unique verification message tied to your address."
          />
          <StepCard
            step="2"
            title="Sign with wallet"
            desc="Use your private key to cryptographically sign the message."
          />
          <StepCard
            step="3"
            title="Verify on-chain"
            desc="We validate the signature matches your address publicly."
          />
        </div>
      </div>

      <div className="border border-border bg-card p-6 space-y-3">
        <h3 className="text-sm font-semibold">Supported wallets</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Any wallet that supports Bitcoin message signing</li>
          <li>• Sparrow Wallet</li>
          <li>• Electrum (TEXITcoin fork)</li>
          <li>• Hardware wallets via compatible software</li>
        </ul>
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  desc,
}: {
  step: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="border border-border bg-card p-4 space-y-2">
      <span className="text-xs font-mono text-primary">Step {step}</span>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </div>
  );
}
