import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight, Cpu, Shield, Zap, Globe, ChevronRight,
  Bot, Brain, Sparkles, Link, BarChart3, Lock
} from "lucide-react";
import { PaymentCard } from "@/components/PaymentCard";
import { PipelineStatus } from "@/components/PipelineStatus";
import { ReportView } from "@/components/ReportView";
import { runResearch, type ResearchResponse } from "@/lib/api";

const TITLE = "NexVerse — AI Research Powered by Blockchain";
const DESCRIPTION = "Ask any question. Pay $0.05 in USDC on Algorand. Get a 3-agent AI research report — verified on-chain with x402 micropayments.";

export const Route = createFileRoute("/")(({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
}));

type Stage = "landing" | "app" | "payment" | "running" | "report";

const FEATURES = [
  {
    icon: Shield,
    color: "cyan",
    title: "x402 Payment Protocol",
    desc: "Industry-standard micropayments. Pay exactly once per report — no subscriptions, no accounts.",
  },
  {
    icon: Brain,
    color: "purple",
    title: "3-Agent AI Pipeline",
    desc: "Planner breaks your query, 3 Researchers work in parallel, Synthesizer merges findings.",
  },
  {
    icon: Link,
    color: "neon",
    title: "Algorand Settlement",
    desc: "Every report payment is settled on-chain. USDC on Algorand TestNet. ~4s confirmation.",
  },
  {
    icon: BarChart3,
    color: "cyan",
    title: "On-Chain Proof",
    desc: "Every transaction is publicly verifiable on Algorand explorer. No trust required.",
  },
  {
    icon: Zap,
    color: "purple",
    title: "Instant Results",
    desc: "Payment verifies in seconds. Reports generate in under 30s using Groq's LLM API.",
  },
  {
    icon: Lock,
    color: "neon",
    title: "Keys Never Leave Server",
    desc: "Wallet signing happens in the BFF layer. Your browser never touches a private key.",
  },
];

const STATS = [
  { value: "$0.05", label: "Per report", sub: "in USDC" },
  { value: "3", label: "AI Agents", sub: "in parallel" },
  { value: "~4s", label: "Settlement", sub: "on Algorand" },
  { value: "100%", label: "On-chain", sub: "verifiable" },
];

const EXAMPLES = [
  "How are stablecoin payments changing cross-border B2B settlement?",
  "What is the state of AI agent interoperability standards in 2026?",
  "Compare Algorand and Solana for micropayment workloads",
];

const HOW_IT_WORKS = [
  { step: "01", title: "Ask a Question", desc: "Type any research topic — from crypto markets to AI trends." },
  { step: "02", title: "x402 Payment Triggered", desc: "Backend returns HTTP 402. BFF signs a $0.05 USDC transaction on Algorand." },
  { step: "03", title: "3 Agents Research", desc: "Planner decomposes query. Three Researcher agents work in parallel on sub-questions." },
  { step: "04", title: "Report Generated", desc: "Synthesizer agent merges all findings into a structured research report." },
];

function Index() {
  const [stage, setStage] = useState<Stage>("landing");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [data, setData] = useState<ResearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setStage("landing");
    setQuery("");
    setSubmitted("");
    setData(null);
    setError(null);
  };

  const goToApp = () => setStage("app");

  const startPayment = () => {
    const q = query.trim();
    if (q.length < 5) {
      setError("Please enter a question with a bit more detail.");
      return;
    }
    setError(null);
    setSubmitted(q);
    setStage("payment");
  };

  const handlePaid = async () => {
    setStage("running");
    setError(null);
    try {
      const res = await runResearch(submitted);
      setData(res);
      setStage("report");
    } catch {
      setError("Payment could not be verified, please try again.");
      setStage("payment");
    }
  };

  /* ── LANDING PAGE ── */
  if (stage === "landing") {
    return (
      <div style={{ minHeight: "100vh", background: "oklch(0.065 0.02 260)", color: "oklch(0.97 0.008 220)", fontFamily: "Inter, sans-serif", overflowX: "hidden" }}>
        {/* ── NAV ── */}
        <nav style={{ position: "sticky", top: 0, zIndex: 50, borderBottom: "1px solid oklch(0.72 0.2 195 / 0.12)", background: "oklch(0.065 0.02 260 / 0.9)", backdropFilter: "blur(16px)", padding: "0 24px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px oklch(0.72 0.2 195 / 0.4)" }}>
                <img src="/logo.png" alt="NexVerse" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.65 0.22 290))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                NexVerse
              </span>
            </div>

            {/* Nav links */}
            <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
              <div style={{ display: "flex", gap: 28 }}>
                {["Features", "How it Works", "Architecture"].map(l => (
                  <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} style={{ color: "oklch(0.58 0.03 250)", fontSize: 14, fontWeight: 500, textDecoration: "none", transition: "color 0.2s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "oklch(0.85 0.15 195)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.58 0.03 250)")}
                  >{l}</a>
                ))}
              </div>
              <button onClick={goToApp} style={{ padding: "8px 20px", borderRadius: 8, background: "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 210))", color: "oklch(0.06 0.02 260)", fontWeight: 600, fontSize: 13, border: "none", cursor: "pointer", boxShadow: "0 0 16px oklch(0.72 0.2 195 / 0.4)", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 0 28px oklch(0.72 0.2 195 / 0.7)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 0 16px oklch(0.72 0.2 195 / 0.4)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                Get Started →
              </button>
            </div>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section style={{ position: "relative", minHeight: "92vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          {/* Animated grid */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(to right, oklch(0.72 0.2 195 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, oklch(0.72 0.2 195 / 0.05) 1px, transparent 1px)", backgroundSize: "60px 60px", animation: "grid-move 20s linear infinite" }} />

          {/* Radial glow orbs */}
          <div style={{ position: "absolute", top: "20%", left: "15%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, oklch(0.72 0.2 195 / 0.08) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: "20%", right: "15%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, oklch(0.65 0.22 290 / 0.08) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

          <div style={{ position: "relative", zIndex: 1, maxWidth: 900, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
            {/* Badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100, border: "1px solid oklch(0.72 0.2 195 / 0.3)", background: "oklch(0.72 0.2 195 / 0.08)", color: "oklch(0.85 0.15 195)", fontSize: 12, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 32 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "oklch(0.7 0.2 150)", boxShadow: "0 0 8px oklch(0.7 0.2 150 / 0.8)", animation: "pulse-glow 2s ease-in-out infinite" }} />
              Live on Algorand TestNet · x402 Protocol
            </div>

            {/* Headline */}
            <h1 style={{ fontSize: "clamp(42px, 7vw, 76px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.04em", marginBottom: 24 }}>
              <span style={{ display: "block", color: "oklch(0.95 0.008 220)" }}>AI Research.</span>
              <span style={{ display: "block", background: "linear-gradient(135deg, oklch(0.85 0.18 195) 0%, oklch(0.72 0.2 195) 40%, oklch(0.65 0.22 290) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                Blockchain Verified.
              </span>
            </h1>

            <p style={{ fontSize: 18, lineHeight: 1.7, color: "oklch(0.58 0.03 250)", maxWidth: 600, margin: "0 auto 40px", fontWeight: 400 }}>
              Ask a question. Pay <strong style={{ color: "oklch(0.85 0.15 195)" }}>$0.05 USDC</strong> on Algorand. Get an AI research report powered by 3 agents — every payment verified on-chain.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={goToApp}
                style={{ padding: "14px 32px", borderRadius: 10, background: "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 210))", color: "oklch(0.06 0.02 260)", fontWeight: 700, fontSize: 15, border: "none", cursor: "pointer", boxShadow: "0 0 32px oklch(0.72 0.2 195 / 0.5), 0 4px 24px oklch(0 0 0 / 0.3)", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 48px oklch(0.72 0.2 195 / 0.7), 0 8px 32px oklch(0 0 0 / 0.4)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 32px oklch(0.72 0.2 195 / 0.5), 0 4px 24px oklch(0 0 0 / 0.3)"; }}
              >
                <Sparkles size={16} /> Get Started
              </button>
              <button
                style={{ padding: "14px 32px", borderRadius: 10, background: "transparent", border: "1px solid oklch(0.72 0.2 195 / 0.35)", color: "oklch(0.85 0.15 195)", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "oklch(0.72 0.2 195 / 0.7)"; e.currentTarget.style.background = "oklch(0.72 0.2 195 / 0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "oklch(0.72 0.2 195 / 0.35)"; e.currentTarget.style.background = "transparent"; }}
                onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
              >
                <Globe size={16} /> How It Works
              </button>
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 72, maxWidth: 700, margin: "72px auto 0" }}>
              {STATS.map(s => (
                <div key={s.value} style={{ padding: "20px 16px", borderRadius: 12, background: "oklch(0.115 0.028 260 / 0.8)", border: "1px solid oklch(0.72 0.2 195 / 0.12)", backdropFilter: "blur(12px)" }}>
                  <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", fontFamily: "monospace", background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.72 0.2 195))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{s.value}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.75 0.02 250)", marginTop: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: "oklch(0.45 0.02 250)", marginTop: 2 }}>{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section id="features" style={{ padding: "100px 24px", maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 14px", borderRadius: 100, border: "1px solid oklch(0.65 0.22 290 / 0.3)", background: "oklch(0.65 0.22 290 / 0.08)", color: "oklch(0.78 0.2 280)", fontSize: 11, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 20 }}>
              <Zap size={12} /> Powered by Blockchain
            </div>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-0.03em", color: "oklch(0.95 0.008 220)", marginBottom: 16 }}>Why NexVerse?</h2>
            <p style={{ fontSize: 16, color: "oklch(0.55 0.03 250)", maxWidth: 500, margin: "0 auto" }}>The first AI research tool with blockchain-verified payments. Every query is a transaction.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {FEATURES.map(f => {
              const colors: Record<string, string> = { cyan: "oklch(0.72 0.2 195)", purple: "oklch(0.65 0.22 290)", neon: "oklch(0.7 0.2 150)" };
              const c = colors[f.color];
              return (
                <div key={f.title}
                  style={{ padding: "28px", borderRadius: 16, background: "oklch(0.115 0.028 260 / 0.85)", border: `1px solid ${c}25`, backdropFilter: "blur(16px)", transition: "all 0.3s", cursor: "default" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = `${c}50`; e.currentTarget.style.boxShadow = `0 8px 40px ${c}18`; e.currentTarget.style.transform = "translateY(-4px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = `${c}25`; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${c}18`, border: `1px solid ${c}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                    <f.icon size={20} style={{ color: c }} />
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "oklch(0.92 0.008 220)", letterSpacing: "-0.02em", marginBottom: 10 }}>{f.title}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.65, color: "oklch(0.55 0.025 250)" }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" style={{ padding: "100px 24px", background: "oklch(0.085 0.022 260)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(to right, oklch(0.72 0.2 195 / 0.03) 1px, transparent 1px), linear-gradient(to bottom, oklch(0.72 0.2 195 / 0.03) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div style={{ maxWidth: 900, margin: "0 auto", position: "relative" }}>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <h2 style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-0.03em", color: "oklch(0.95 0.008 220)", marginBottom: 16 }}>How It Works</h2>
              <p style={{ fontSize: 16, color: "oklch(0.55 0.03 250)" }}>Four steps from question to blockchain-verified report.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {HOW_IT_WORKS.map((s, i) => (
                <div key={s.step}
                  style={{ padding: "28px", borderRadius: 16, background: "oklch(0.115 0.028 260 / 0.85)", border: "1px solid oklch(0.72 0.2 195 / 0.12)", backdropFilter: "blur(12px)", display: "flex", gap: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, fontFamily: "monospace", color: "oklch(0.72 0.2 195)", letterSpacing: "0.04em", flexShrink: 0, paddingTop: 2 }}>{s.step}</div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "oklch(0.92 0.008 220)", marginBottom: 8 }}>{s.title}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.65, color: "oklch(0.55 0.025 250)" }}>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ARCHITECTURE ── */}
        <section id="architecture" style={{ padding: "100px 24px", maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-0.03em", color: "oklch(0.95 0.008 220)", marginBottom: 16 }}>Architecture</h2>
          </div>
          <div style={{ padding: 32, borderRadius: 20, background: "oklch(0.115 0.028 260 / 0.85)", border: "1px solid oklch(0.72 0.2 195 / 0.15)", backdropFilter: "blur(16px)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              {[
                { label: "React Frontend", sub: ":8080", icon: Globe, color: "oklch(0.72 0.2 195)" },
                { label: "→", sub: "", icon: null, color: "oklch(0.45 0.02 250)" },
                { label: "BFF Proxy", sub: ":4022", icon: Shield, color: "oklch(0.65 0.22 290)" },
                { label: "→", sub: "", icon: null, color: "oklch(0.45 0.02 250)" },
                { label: "FastAPI Backend", sub: ":4021", icon: Cpu, color: "oklch(0.7 0.2 150)" },
                { label: "→", sub: "", icon: null, color: "oklch(0.45 0.02 250)" },
                { label: "Algorand TestNet", sub: "x402", icon: Link, color: "oklch(0.72 0.2 195)" },
              ].map((n, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  {n.icon ? (
                    <>
                      <div style={{ width: 52, height: 52, borderRadius: 14, background: `${n.color}18`, border: `1px solid ${n.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <n.icon size={22} style={{ color: n.color }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: "oklch(0.7 0.02 250)", textAlign: "center" }}>{n.label}</span>
                      {n.sub && <span style={{ fontSize: 10, fontFamily: "monospace", color: n.color, opacity: 0.8 }}>{n.sub}</span>}
                    </>
                  ) : (
                    <ArrowRight size={20} style={{ color: n.color, marginTop: 16 }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ── */}
        <section style={{ padding: "80px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, oklch(0.72 0.2 195 / 0.05), oklch(0.65 0.22 290 / 0.05))" }} />
          <div style={{ position: "relative", maxWidth: 600, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-0.03em", color: "oklch(0.95 0.008 220)", marginBottom: 16 }}>
              Ready to Research?
            </h2>
            <p style={{ fontSize: 16, color: "oklch(0.55 0.03 250)", marginBottom: 32 }}>
              One click. $0.05 USDC. A blockchain-verified research report.
            </p>
            <button onClick={goToApp}
              style={{ padding: "16px 40px", borderRadius: 12, background: "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 290))", color: "oklch(0.06 0.02 260)", fontWeight: 700, fontSize: 16, border: "none", cursor: "pointer", boxShadow: "0 0 40px oklch(0.72 0.2 195 / 0.5)", display: "inline-flex", alignItems: "center", gap: 10, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 0 60px oklch(0.72 0.2 195 / 0.7)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 40px oklch(0.72 0.2 195 / 0.5)"; }}
            >
              <Bot size={20} /> Launch Research AI
            </button>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ borderTop: "1px solid oklch(0.72 0.2 195 / 0.1)", padding: "32px 24px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src="/logo.png" alt="NexVerse" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: "oklch(0.72 0.2 195)" }}>NexVerse</span>
            </div>
            <p style={{ fontSize: 13, color: "oklch(0.45 0.02 250)" }}>
              Built for Hackathon 2026 · x402 + Algorand + Groq · All payments on Algorand TestNet
            </p>
          </div>
        </footer>
      </div>
    );
  }

  /* ── APP SHELL (research flow) ── */
  return (
    <div style={{ minHeight: "100vh", background: "oklch(0.065 0.02 260)", color: "oklch(0.97 0.008 220)", fontFamily: "Inter, sans-serif" }}>
      {/* App header */}
      <header style={{ borderBottom: "1px solid oklch(0.72 0.2 195 / 0.12)", background: "oklch(0.065 0.02 260 / 0.95)", backdropFilter: "blur(16px)", padding: "0 24px", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={reset} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 12px oklch(0.72 0.2 195 / 0.4)" }}>
              <img src="/logo.png" alt="NexVerse" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em", background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.65 0.22 290))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>NexVerse</span>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "oklch(0.7 0.2 150)", fontWeight: 500 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.7 0.2 150)", boxShadow: "0 0 8px oklch(0.7 0.2 150 / 0.8)" }} />
              Algorand TestNet Live
            </div>
            <button onClick={reset} style={{ padding: "6px 14px", borderRadius: 7, background: "transparent", border: "1px solid oklch(0.72 0.2 195 / 0.25)", color: "oklch(0.72 0.2 195)", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>← Landing</button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
        {/* Home search */}
        {stage === "app" && (
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 14px", borderRadius: 100, border: "1px solid oklch(0.72 0.2 195 / 0.3)", background: "oklch(0.72 0.2 195 / 0.08)", color: "oklch(0.85 0.15 195)", fontSize: 12, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 20 }}>
                <Sparkles size={12} /> AI Research · Pay per Query
              </div>
              <h1 style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.08, marginBottom: 16 }}>
                <span style={{ color: "oklch(0.95 0.008 220)" }}>What do you want </span>
                <span style={{ background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.72 0.2 195), oklch(0.65 0.22 290))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>researched?</span>
              </h1>
              <p style={{ fontSize: 15, color: "oklch(0.55 0.03 250)", lineHeight: 1.6 }}>Each report costs <strong style={{ color: "oklch(0.85 0.15 195)" }}>$0.05 USDC</strong> — settled on Algorand in ~4 seconds.</p>
            </div>

            {/* Search box */}
            <div style={{ padding: 4, borderRadius: 16, background: "oklch(0.115 0.028 260 / 0.9)", border: "1px solid oklch(0.72 0.2 195 / 0.2)", backdropFilter: "blur(16px)", boxShadow: "0 8px 48px oklch(0 0 0 / 0.3), inset 0 1px 0 oklch(1 0 0 / 0.06)", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px" }}>
                <Brain size={20} style={{ color: "oklch(0.72 0.2 195)", flexShrink: 0 }} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && startPayment()}
                  placeholder="Ask about markets, tech trends, blockchain protocols..."
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 16, color: "oklch(0.92 0.008 220)", padding: "8px 0" }}
                />
                <button onClick={startPayment}
                  style={{ padding: "10px 20px", borderRadius: 10, background: "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 210))", color: "oklch(0.06 0.02 260)", fontWeight: 700, fontSize: 14, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, flexShrink: 0, boxShadow: "0 0 20px oklch(0.72 0.2 195 / 0.4)", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 32px oklch(0.72 0.2 195 / 0.7)"}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "0 0 20px oklch(0.72 0.2 195 / 0.4)"}
                >
                  Research <ArrowRight size={15} />
                </button>
              </div>
            </div>

            {error && (
              <p style={{ color: "oklch(0.65 0.23 25)", fontSize: 13, marginBottom: 16 }}>⚠ {error}</p>
            )}

            {/* Example queries */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 48 }}>
              {EXAMPLES.map(e => (
                <button key={e} onClick={() => setQuery(e)}
                  style={{ padding: "7px 14px", borderRadius: 100, border: "1px solid oklch(0.72 0.2 195 / 0.2)", background: "oklch(0.72 0.2 195 / 0.05)", color: "oklch(0.65 0.025 250)", fontSize: 12, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "oklch(0.72 0.2 195 / 0.4)"; e.currentTarget.style.color = "oklch(0.85 0.15 195)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "oklch(0.72 0.2 195 / 0.2)"; e.currentTarget.style.color = "oklch(0.65 0.025 250)"; }}
                >{e}</button>
              ))}
            </div>

            {/* How it works mini */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {[
                { icon: Shield, label: "$0.05 USDC", sub: "x402 payment" },
                { icon: Bot, label: "3 AI Agents", sub: "parallel research" },
                { icon: Link, label: "~4s on-chain", sub: "Algorand settlement" },
              ].map(c => (
                <div key={c.label} style={{ padding: "20px 16px", borderRadius: 12, background: "oklch(0.115 0.028 260 / 0.8)", border: "1px solid oklch(0.72 0.2 195 / 0.1)" }}>
                  <c.icon size={18} style={{ color: "oklch(0.72 0.2 195)", marginBottom: 10 }} />
                  <div style={{ fontSize: 15, fontWeight: 700, color: "oklch(0.9 0.008 220)", letterSpacing: "-0.02em" }}>{c.label}</div>
                  <div style={{ fontSize: 12, color: "oklch(0.5 0.025 250)", marginTop: 4 }}>{c.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {stage === "payment" && (
          <div>
            {error && (
              <p style={{ textAlign: "center", color: "oklch(0.65 0.23 25)", fontSize: 14, marginBottom: 20 }}>⚠ {error}</p>
            )}
            <PaymentCard query={submitted} onBack={() => setStage("app")} onPaid={handlePaid} />
          </div>
        )}

        {stage === "running" && <PipelineStatus query={submitted} />}

        {stage === "report" && data && <ReportView data={data} onReset={reset} />}
      </main>
    </div>
  );
}
