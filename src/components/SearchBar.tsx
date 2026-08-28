import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { api } from "@/lib/zcu-api";

export function SearchBar({ size = "md" }: { size?: "md" | "lg" }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;
    setBusy(true);
    setError(null);
    try {
      if (/^\d+$/.test(query)) {
        const block = await api.block(query);
        await navigate({ to: "/block/$hash", params: { hash: block.hash } });
      } else if (/^0x[0-9a-fA-F]{40}$/.test(query)) {
        await api.address(query);
        await navigate({ to: "/address/$address", params: { address: query } });
      } else if (/^0x[0-9a-fA-F]{64}$/.test(query)) {
        try {
          await api.block(query);
          await navigate({ to: "/block/$hash", params: { hash: query } });
        } catch {
          await api.tx(query);
          await navigate({ to: "/tx/$txid", params: { txid: query } });
        }
      } else {
        throw new Error("Invalid ZCU identifier");
      }
    } catch {
      setError("No ZCU block, transaction, or address matched that search.");
    } finally {
      setBusy(false);
    }
  }

  const height = size === "lg" ? "h-14" : "h-10";
  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="group relative flex items-stretch border border-input bg-card/80 shadow-signal transition-colors focus-within:border-primary">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search unit height, 0x hash, or address"
          aria-label="Search the ZCU chain"
          className={`min-w-0 flex-1 bg-transparent pl-11 pr-3 font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground ${height}`}
        />
        <button type="submit" disabled={busy} className={`border-l border-border bg-secondary px-4 font-mono text-[10px] font-bold uppercase text-primary transition-colors hover:bg-accent disabled:opacity-50 ${height}`}>
          {busy ? "Scanning" : "Search"}
        </button>
      </div>
      {error && <p className="mt-2 font-mono text-xs text-destructive">{error}</p>}
    </form>
  );
}
