import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ZCU_ADDRESS, ZCU_BLOCK_ID, ZCU_HASH } from "@/lib/zcu-config";
import { api, ApiUnavailableError } from "@/lib/zcu-api";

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
      if (ZCU_BLOCK_ID.test(query) && !query.startsWith("0x")) {
        const block = await api.block(query);
        await navigate({ to: "/block/$hash", params: { hash: block.hash } });
      } else if (ZCU_ADDRESS.test(query)) {
        await api.address(query);
        await navigate({ to: "/address/$address", params: { address: query } });
      } else if (ZCU_HASH.test(query)) {
        try {
          await api.block(query);
          await navigate({ to: "/block/$hash", params: { hash: query } });
        } catch (error) {
          if (
            !(error instanceof ApiUnavailableError) ||
            (error.status !== 400 && error.status !== 404)
          )
            throw error;
          await api.tx(query);
          await navigate({ to: "/tx/$txid", params: { txid: query } });
        }
      } else {
        throw new Error("Invalid ZCU identifier");
      }
    } catch (error) {
      setError(
        error instanceof ApiUnavailableError && error.status >= 500
          ? "The ZCU data feed is unavailable. Please try again."
          : "No ZCU block, transaction, or address matched that search.",
      );
    } finally {
      setBusy(false);
    }
  }

  const height = size === "lg" ? "h-14" : "h-10";
  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="group relative flex items-stretch border border-input bg-card/80 shadow-signal transition-colors focus-within:border-primary">
        <Search
          className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search unit height, 0x hash, or address"
          aria-label="Search the ZCU chain"
          className={`min-w-0 flex-1 bg-transparent pl-11 pr-3 font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground ${height}`}
        />
        <Button
          variant="secondary"
          type="submit"
          disabled={busy}
          className={`border-l border-border bg-secondary px-4 font-mono text-[10px] font-bold uppercase text-primary transition-colors hover:bg-accent disabled:opacity-50 ${height}`}
        >
          {busy ? "Scanning" : "Search"}
        </Button>
      </div>
      {error && <p className="mt-2 font-mono text-xs text-destructive">{error}</p>}
    </form>
  );
}
