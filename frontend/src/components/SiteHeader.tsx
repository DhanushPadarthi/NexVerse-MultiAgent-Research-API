import { useState } from "react";
import { HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "You ask a question",
    body: "Type any research question. NexVerse breaks it into focused sub-questions before any work begins.",
  },
  {
    title: "Payment is verified on-chain",
    body: "A $0.05 USDC micropayment is settled and automatically verified on Algorand TestNet using the x402 protocol — no accounts, no subscriptions.",
  },
  {
    title: "AI agents research and synthesise",
    body: "Three agents research in parallel, then a synthesiser combines their findings into one clean, readable report.",
  },
];

export function SiteHeader({ onHome }: { onHome: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 sm:flex sm:justify-between">
        <button
          onClick={onHome}
          className="flex min-w-0 items-center gap-2.5 text-left"
          aria-label="NexVerse Research home"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 18 L10 6 L14 14 L20 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="truncate text-[15px] font-semibold tracking-tight">
            NexVerse Research
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground sm:inline">
            Algorand TestNet
          </span>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="How it works">
                <HelpCircle className="h-[18px] w-[18px] text-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-xl tracking-tight">How it works</DialogTitle>
                <DialogDescription>
                  Pay-per-use research, settled in cents on Algorand.
                </DialogDescription>
              </DialogHeader>
              <ol className="mt-2 space-y-5">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{s.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
