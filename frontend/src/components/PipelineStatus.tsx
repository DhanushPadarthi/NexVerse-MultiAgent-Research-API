import { useEffect, useState } from "react";
import { Check, Loader2, Cpu, Brain, Sparkles } from "lucide-react";

const STEPS = [
  { title: "Planning", desc: "Planner agent breaking query into sub-questions", icon: Sparkles },
  { title: "Researching", desc: "3 agents working in parallel on sub-questions", icon: Brain },
  { title: "Synthesizing", desc: "Synthesizer merging all findings into report", icon: Cpu },
];

const AGENTS = [
  { label: "Agent 01", role: "Sources & Data" },
  { label: "Agent 02", role: "Context & Background" },
  { label: "Agent 03", role: "Risks & Outlook" },
];

export function PipelineStatus({ query }: { query: string }) {
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 1800);
    const t2 = setTimeout(() => setStep(2), 5200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100, border: "1px solid oklch(0.7 0.2 150 / 0.3)", background: "oklch(0.7 0.2 150 / 0.08)", color: "oklch(0.7 0.2 150)", fontSize: 12, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.7 0.2 150)", boxShadow: "0 0 8px oklch(0.7 0.2 150 / 0.8)" }} />
          Research In Progress
        </div>
        <h2 style={{ fontSize: "clamp(18px, 3vw, 26px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.3, color: "oklch(0.92 0.008 220)", maxWidth: 560, margin: "0 auto" }}>
          "{query}"
        </h2>
      </div>

      {/* Pipeline card */}
      <div style={{ padding: "28px", borderRadius: 20, background: "oklch(0.115 0.028 260 / 0.9)", border: "1px solid oklch(0.72 0.2 195 / 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 8px 48px oklch(0 0 0 / 0.3)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "active" : "todo";
            return (
              <div key={s.title}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "16px 0" }}>
                  {/* Step indicator */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: state === "done" ? "linear-gradient(135deg, oklch(0.7 0.2 150), oklch(0.6 0.2 155))" : state === "active" ? "oklch(0.72 0.2 195 / 0.15)" : "oklch(0.18 0.03 260)",
                    border: state === "done" ? "1px solid oklch(0.7 0.2 150 / 0.5)" : state === "active" ? "1px solid oklch(0.72 0.2 195 / 0.4)" : "1px solid oklch(0.28 0.04 260)",
                    boxShadow: state === "active" ? "0 0 16px oklch(0.72 0.2 195 / 0.4)" : "none",
                    transition: "all 0.4s",
                  }}>
                    {state === "done"
                      ? <Check size={16} style={{ color: "oklch(0.06 0.02 260)" }} />
                      : state === "active"
                      ? <Loader2 size={16} style={{ color: "oklch(0.72 0.2 195)", animation: "spin 1s linear infinite" }} />
                      : <span style={{ fontSize: 12, fontFamily: "monospace", color: "oklch(0.45 0.025 250)", fontWeight: 700 }}>{i + 1}</span>
                    }
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                      <p style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em", color: state === "todo" ? "oklch(0.45 0.025 250)" : "oklch(0.92 0.008 220)" }}>
                        {s.title}
                      </p>
                      <span style={{
                        fontSize: 10, fontFamily: "monospace", fontWeight: 600, padding: "2px 8px", borderRadius: 100,
                        background: state === "done" ? "oklch(0.7 0.2 150 / 0.15)" : state === "active" ? "oklch(0.72 0.2 195 / 0.15)" : "oklch(0.18 0.03 260)",
                        color: state === "done" ? "oklch(0.7 0.2 150)" : state === "active" ? "oklch(0.72 0.2 195)" : "oklch(0.42 0.025 250)",
                        border: `1px solid ${state === "done" ? "oklch(0.7 0.2 150 / 0.3)" : state === "active" ? "oklch(0.72 0.2 195 / 0.3)" : "oklch(0.28 0.04 260)"}`,
                        textTransform: "uppercase", letterSpacing: "0.06em",
                      }}>
                        {state === "done" ? "complete" : state === "active" ? "running" : "queued"}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: "oklch(0.5 0.025 250)", lineHeight: 1.5 }}>{s.desc}</p>

                    {/* Agent sub-cards for research step */}
                    {i === 1 && state !== "todo" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
                        {AGENTS.map((a, ai) => (
                          <div key={a.label} style={{ padding: "12px", borderRadius: 10, background: "oklch(0.09 0.022 260)", border: "1px solid oklch(0.72 0.2 195 / 0.12)" }}>
                            <p style={{ fontSize: 11, fontFamily: "monospace", fontWeight: 600, color: "oklch(0.72 0.2 195)", marginBottom: 3 }}>{a.label}</p>
                            <p style={{ fontSize: 11, color: "oklch(0.45 0.025 250)", marginBottom: 10 }}>{a.role}</p>
                            <div style={{ height: 3, borderRadius: 2, background: "oklch(0.2 0.03 260)", overflow: "hidden" }}>
                              {state === "done"
                                ? <div style={{ height: "100%", width: "100%", background: "linear-gradient(90deg, oklch(0.7 0.2 150), oklch(0.6 0.2 155))", borderRadius: 2 }} />
                                : <div style={{ height: "100%", width: "50%", background: "linear-gradient(90deg, oklch(0.72 0.2 195), oklch(0.65 0.22 210))", borderRadius: 2, animation: "bar 1.8s ease-in-out infinite", animationDelay: `${ai * 0.3}s` }} />
                              }
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ height: 1, background: "oklch(0.72 0.2 195 / 0.08)", marginLeft: 52 }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <p style={{ textAlign: "center", fontSize: 12, color: "oklch(0.45 0.02 250)", marginTop: 16 }}>
        ⛓ Payment verified on Algorand · Keep this tab open until report is ready
      </p>
    </div>
  );
}
