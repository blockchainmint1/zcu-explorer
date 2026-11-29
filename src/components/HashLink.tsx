import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { shortHash } from "@/lib/zcu-api";

type Kind = "block" | "tx" | "address";

export function HashLink({
  hash,
  kind,
  full = false,
  head,
  tail,
  className = "",
}: {
  hash: string;
  kind: Kind;
  full?: boolean;
  head?: number;
  tail?: number;
  className?: string;
}) {
  const label = full ? hash : shortHash(hash, head ?? 8, tail ?? 8);
  const classes = `break-all font-mono text-primary hover:underline ${className}`;
  return (
    <span className="group inline-flex min-w-0 items-center gap-1.5">
      {kind === "block" ? (
        <Link to="/block/$hash" params={{ hash }} className={classes}>
          {label}
        </Link>
      ) : kind === "tx" ? (
        <Link to="/tx/$txid" params={{ txid: hash }} className={classes}>
          {label}
        </Link>
      ) : (
        <Link to="/address/$address" params={{ address: hash }} className={classes}>
          {label}
        </Link>
      )}
      <CopyButton text={hash} />
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      onClick={copy}
      className="size-5 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100 focus:opacity-100"
      title="Copy identifier"
      aria-label="Copy identifier"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
    </Button>
  );
}
