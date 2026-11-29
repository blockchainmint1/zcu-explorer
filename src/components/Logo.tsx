import zeroChillLogo from "@/assets/zcu-logo-small.webp.asset.json";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="size-8" />
      <span className="leading-none uppercase italic">
        <span className="block text-sm font-extrabold text-foreground">Zero Chill</span>
        <span className="mt-0.5 block font-mono text-[9px] not-italic text-primary">
          Units · ZCU
        </span>
      </span>
    </span>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex overflow-hidden rounded-sm border border-primary/40 bg-secondary ${className}`}
    >
      <img
        src={zeroChillLogo.url}
        alt=""
        width={96}
        height={96}
        className="h-full w-full object-cover object-center"
      />
    </span>
  );
}
