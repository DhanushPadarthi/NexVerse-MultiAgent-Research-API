import { useEffect, useState } from "react";
import { checkHealth } from "@/lib/api";

export function SiteFooter() {
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    let alive = true;
    const ping = async () => {
      const ok = await checkHealth();
      if (alive) setStatus(ok ? "online" : "offline");
    };
    ping();
    const id = setInterval(ping, 30_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const dot =
    status === "online"
      ? "bg-success"
      : status === "offline"
        ? "bg-destructive"
        : "bg-muted-foreground";

  return (
    <footer className="mt-auto border-t border-border/70">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-5 text-xs text-muted-foreground sm:flex sm:justify-between">
        <p className="min-w-0 truncate">
          © {new Date().getFullYear()} NexVerse Research · x402 micropayments on Algorand
        </p>
        <span className="flex shrink-0 items-center gap-2 font-mono">
          <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
          system status:{" "}
          {status === "checking" ? "checking…" : status === "online" ? "online" : "offline"}
        </span>
      </div>
    </footer>
  );
}
