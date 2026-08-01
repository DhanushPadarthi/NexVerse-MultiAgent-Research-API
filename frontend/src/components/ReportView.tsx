import { useState } from "react";
import { ExternalLink, RotateCcw, ChevronDown, ChevronRight, Link, CheckCircle2, FileText, List } from "lucide-react";
import { EXPLORER_BASE, type ResearchResponse } from "@/lib/api";

function ReportBody({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) {
          return (
            <h3 key={i} style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.025em", color: "oklch(0.95 0.008 220)", paddingTop: 8, marginBottom: -4 }}>
              <span style={{ background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.72 0.2 195))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                {b.replace(/^##\s+/, "")}
              </span>
            </h3>
          );
        }
        if (b.startsWith("# ")) {
          return (
            <h2 key={i} style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", color: "oklch(0.95 0.008 220)", paddingTop: 8 }}>
              {b.replace(/^#\s+/, "")}
            </h2>
          );
        }
        const lines = b.split("\n");
        if (lines.every(l => /^\s*(\d+\.|[-*])\s+/.test(l))) {
          return (
            <ul key={i} style={{ paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
              {lines.map((l, li) => (
                <li key={li} style={{ display: "flex", gap: 12, fontSize: 14, lineHeight: 1.7, color: "oklch(0.78 0.012 240)" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.72 0.2 195)", flexShrink: 0, marginTop: 8 }} />
                  <span>{l.replace(/^\s*(\d+\.|[-*])\s+/, "")}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.8, color: "oklch(0.75 0.012 240)" }}>
            {b}
          </p>
        );
      })}
    </div>
  );
}

export function ReportView({ data, onReset }: { data: ResearchResponse; onReset: () => void }) {
  const [findingsOpen, setFindingsOpen] = useState(false);

  const findings = data.findings?.length > 0
    ? data.findings
    : (data.sub_questions ?? []).map(q => ({ question: q, answer: "No answer returned." }));

  const shortAddr = data.paid_by
    ? `${data.paid_by.slice(0, 8)}...${data.paid_by.slice(-6)}`
    : "";

  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
      {/* Report header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20, marginBottom: 32, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "oklch(0.7 0.2 150)", boxShadow: "0 0 8px oklch(0.7 0.2 150 / 0.8)" }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: "oklch(0.7 0.2 150)", textTransform: "uppercase", letterSpacing: "0.07em" }}>Research Complete</span>
          </div>
          <h1 style={{ fontSize: "clamp(20px, 3vw, 30px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.25, color: "oklch(0.95 0.008 220)" }}>
            {data.query}
          </h1>
        </div>
        <button onClick={onReset}
          style={{ padding: "10px 20px", borderRadius: 10, background: "transparent", border: "1px solid oklch(0.72 0.2 195 / 0.25)", color: "oklch(0.72 0.2 195)", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, flexShrink: 0, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "oklch(0.72 0.2 195 / 0.1)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
          <RotateCcw size={14} /> New Research
        </button>
      </div>

      {/* Report card */}
      <div style={{ padding: "32px", borderRadius: 20, background: "oklch(0.115 0.028 260 / 0.9)", border: "1px solid oklch(0.72 0.2 195 / 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 8px 48px oklch(0 0 0 / 0.3), inset 0 1px 0 oklch(1 0 0 / 0.05)", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid oklch(0.72 0.2 195 / 0.1)" }}>
          <FileText size={16} style={{ color: "oklch(0.72 0.2 195)" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "oklch(0.65 0.025 250)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Research Report</span>
        </div>
        <ReportBody text={data.report} />
      </div>

      {/* Sub-questions collapsible */}
      <div style={{ borderRadius: 16, background: "oklch(0.115 0.028 260 / 0.85)", border: "1px solid oklch(0.72 0.2 195 / 0.12)", backdropFilter: "blur(16px)", marginBottom: 16, overflow: "hidden" }}>
        <button onClick={() => setFindingsOpen(!findingsOpen)}
          style={{ width: "100%", padding: "18px 24px", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", color: "inherit" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <List size={16} style={{ color: "oklch(0.65 0.22 290)" }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: "oklch(0.88 0.008 220)" }}>Sub-questions & Agent Findings</span>
            <span style={{ fontSize: 11, fontFamily: "monospace", padding: "2px 8px", borderRadius: 100, background: "oklch(0.65 0.22 290 / 0.12)", border: "1px solid oklch(0.65 0.22 290 / 0.25)", color: "oklch(0.65 0.22 290)" }}>
              {findings.length} tracks
            </span>
          </div>
          {findingsOpen ? <ChevronDown size={16} style={{ color: "oklch(0.5 0.025 250)" }} /> : <ChevronRight size={16} style={{ color: "oklch(0.5 0.025 250)" }} />}
        </button>

        {findingsOpen && (
          <div style={{ borderTop: "1px solid oklch(0.72 0.2 195 / 0.08)" }}>
            {findings.map((f, i) => (
              <div key={i} style={{ padding: "20px 24px", borderBottom: i < findings.length - 1 ? "1px solid oklch(0.72 0.2 195 / 0.07)" : "none" }}>
                <div style={{ display: "flex", gap: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "oklch(0.65 0.22 290 / 0.15)", border: "1px solid oklch(0.65 0.22 290 / 0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 11, fontFamily: "monospace", fontWeight: 800, color: "oklch(0.65 0.22 290)" }}>0{i + 1}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: "oklch(0.88 0.008 220)", marginBottom: 8, lineHeight: 1.5 }}>{f.question}</p>
                    <p style={{ fontSize: 13, lineHeight: 1.7, color: "oklch(0.58 0.025 250)" }}>{f.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blockchain verification */}
      <div style={{ padding: "20px 24px", borderRadius: 16, background: "oklch(0.09 0.022 260)", border: "1px solid oklch(0.7 0.2 150 / 0.2)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "oklch(0.7 0.2 150 / 0.12)", border: "1px solid oklch(0.7 0.2 150 / 0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle2 size={18} style={{ color: "oklch(0.7 0.2 150)" }} />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: "oklch(0.7 0.2 150)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
              ⛓ Verified on Algorand TestNet
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Link size={11} style={{ color: "oklch(0.45 0.025 250)" }} />
              <span style={{ fontSize: 11, fontFamily: "monospace", color: "oklch(0.55 0.025 250)" }}>{shortAddr}</span>
            </div>
          </div>
        </div>
        <a
          href={`${EXPLORER_BASE}/${encodeURIComponent(data.paid_by ?? "")}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 8, background: "oklch(0.7 0.2 150 / 0.1)", border: "1px solid oklch(0.7 0.2 150 / 0.25)", color: "oklch(0.7 0.2 150)", fontSize: 12, fontWeight: 600, textDecoration: "none", transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "oklch(0.7 0.2 150 / 0.2)"}
          onMouseLeave={e => e.currentTarget.style.background = "oklch(0.7 0.2 150 / 0.1)"}
        >
          View Transaction <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
