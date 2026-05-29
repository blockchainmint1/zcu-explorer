import { Link } from "@tanstack/react-router";
import { shortHash } from "@/lib/txc-api";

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
  const cls = `font-mono text-primary hover:underline break-all ${className}`;
  if (kind === "block") {
    return (
      <Link to="/block/$hash" params={{ hash }} className={cls}>
        {label}
      </Link>
    );
  }
  if (kind === "tx") {
    return (
      <Link to="/tx/$txid" params={{ txid: hash }} className={cls}>
        {label}
      </Link>
    );
  }
  return (
    <Link to="/address/$address" params={{ address: hash }} className={cls}>
      {label}
    </Link>
  );
}