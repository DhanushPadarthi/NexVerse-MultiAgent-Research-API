import { useState } from "react";
import { Loader2, Shield, Wallet, Zap, CheckCircle2, Link } from "lucide-react";

type Props = {
  query: string;
  onBack: () => void;
  onPaid: () => void;
};

export function PaymentCard({ query, onBack, onPaid }: Props) {
  const [demoMode, setDemoMode] = useState(true);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [processing, setProcessing] = useState(false);

  const connect = async () => {
    setConnecting(true);
    await new Promise(r => setTimeout(r, 900));
    setConnecting(false);
    setConnected(true);
  };

  const pay = async () => {
    setProcessing(true);
    await new Promise(r => setTimeout(r, demoMode ? 1400 : 1000));
    onPaid();
  };

  const cardStyle: React.CSSProperties = {
    maxWidth: 480,
    margin: "0 auto",
    padding: "32px",
    borderRadius: 20,
    background: "oklch(0.115 0.028 260 / 0.95)",
    border: "1px solid oklch(0.72 0.2 195 / 0.2)",
    backdropFilter: "blur(24px)",
    boxShadow: "0 16px 64px oklch(0 0 0 / 0.5), 0 0 0 1px oklch(0.72 0.2 195 / 0.06), inset 0 1px 0 oklch(1 0 0 / 0.06)",
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      {/* Header badge */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100, border: "1px solid oklch(0.72 0.2 195 / 0.3)", background: "oklch(0.72 0.2 195 / 0.08)", color: "oklch(0.85 0.15 195)", fontSize: 12, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase" }}>
          <Shield size={12} /> x402 Payment Required
        </div>
      </div>

      <div style={cardStyle}>
        {/* Query preview */}
        <div style={{ padding: "16px 20px", borderRadius: 12, background: "oklch(0.1 0.025 260 / 0.8)", border: "1px solid oklch(0.72 0.2 195 / 0.12)", marginBottom: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 500, color: "oklch(0.72 0.2 195)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Research query</p>
          <p style={{ fontSize: 14, lineHeight: 1.55, color: "oklch(0.88 0.008 220)", fontWeight: 500, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{query}</p>
        </div>

        {/* Price breakdown */}
        <div style={{ padding: "20px", borderRadius: 14, background: "oklch(0.085 0.02 260)", border: "1px solid oklch(0.72 0.2 195 / 0.15)", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 14, color: "oklch(0.58 0.03 250)" }}>Report cost</span>
            <span style={{ fontSize: 28, fontWeight: 800, fontFamily: "monospace", letterSpacing: "-0.03em", background: "linear-gradient(135deg, oklch(0.85 0.18 195), oklch(0.72 0.2 195))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>$0.05</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: "oklch(0.48 0.025 250)" }}>
            <span>Settled instantly · no subscription</span>
            <span style={{ fontFamily: "monospace", color: "oklch(0.65 0.22 290)", fontSize: 11 }}>USDC · Algorand</span>
          </div>

          {/* Chain info */}
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid oklch(0.72 0.2 195 / 0.1)", display: "flex", gap: 12 }}>
            {[
              { label: "Network", value: "Algorand TestNet" },
              { label: "Protocol", value: "x402 v2" },
              { label: "Asset", value: "USDC #10458941" },
            ].map(i => (
              <div key={i.label} style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: "oklch(0.45 0.02 250)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{i.label}</div>
                <div style={{ fontSize: 11, fontFamily: "monospace", color: "oklch(0.72 0.2 195)", fontWeight: 600 }}>{i.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Demo mode toggle */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderRadius: 12, border: "1px solid oklch(0.72 0.2 195 / 0.15)", marginBottom: 20, cursor: "pointer" }}
          onClick={() => { setDemoMode(!demoMode); setConnected(false); }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: "oklch(0.88 0.008 220)", marginBottom: 3 }}>Demo mode</p>
            <p style={{ fontSize: 12, color: "oklch(0.5 0.025 250)" }}>Auto-sign with hosted test wallet (recommended)</p>
          </div>
          {/* Toggle */}
          <div style={{ width: 44, height: 24, borderRadius: 12, background: demoMode ? "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 210))" : "oklch(0.2 0.03 260)", border: `1px solid ${demoMode ? "oklch(0.72 0.2 195 / 0.5)" : "oklch(0.35 0.03 260)"}`, position: "relative", transition: "all 0.3s", flexShrink: 0, boxShadow: demoMode ? "0 0 12px oklch(0.72 0.2 195 / 0.4)" : "none" }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: demoMode ? 22 : 2, transition: "left 0.3s", boxShadow: "0 1px 4px oklch(0 0 0 / 0.3)" }} />
          </div>
        </div>

        {/* Connect wallet (non-demo) */}
        {!demoMode && (
          <button onClick={connect} disabled={connecting || connected || processing}
            style={{ width: "100%", padding: "12px", borderRadius: 10, background: "transparent", border: `1px solid ${connected ? "oklch(0.7 0.2 150 / 0.5)" : "oklch(0.72 0.2 195 / 0.3)"}`, color: connected ? "oklch(0.7 0.2 150)" : "oklch(0.85 0.15 195)", fontWeight: 600, fontSize: 14, cursor: connecting || connected ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12, transition: "all 0.2s", opacity: (connecting || connected) ? 0.7 : 1 }}>
            {connecting ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : connected ? <CheckCircle2 size={16} /> : <Wallet size={16} />}
            {connected ? "Pera Wallet Connected" : connecting ? "Connecting..." : "Connect Pera Wallet"}
          </button>
        )}

        {/* Pay button */}
        <button onClick={pay} disabled={processing || (!demoMode && !connected)}
          style={{ width: "100%", padding: "14px", borderRadius: 12, background: processing ? "oklch(0.18 0.03 260)" : "linear-gradient(135deg, oklch(0.72 0.2 195), oklch(0.65 0.22 290))", color: processing ? "oklch(0.65 0.025 250)" : "oklch(0.06 0.02 260)", fontWeight: 700, fontSize: 15, border: "none", cursor: processing || (!demoMode && !connected) ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: processing ? "none" : "0 0 28px oklch(0.72 0.2 195 / 0.5), 0 4px 16px oklch(0 0 0 / 0.3)", transition: "all 0.3s", marginBottom: 12 }}>
          {processing ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Zap size={16} />}
          {processing ? "Signing & Broadcasting..." : demoMode ? "Pay & Generate (test wallet)" : "Pay & Generate"}
        </button>

        <button onClick={onBack} disabled={processing}
          style={{ width: "100%", background: "none", border: "none", color: "oklch(0.48 0.025 250)", fontSize: 13, cursor: "pointer", padding: "8px", textDecoration: "underline", textUnderlineOffset: 3 }}>
          ← Edit question
        </button>
      </div>

      {/* Footer note */}
      <div style={{ marginTop: 16, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Link size={12} style={{ color: "oklch(0.45 0.02 250)" }} />
        <p style={{ fontSize: 12, color: "oklch(0.45 0.02 250)" }}>Private keys never touch the browser — signed server-side via BFF.</p>
      </div>
    </div>
  );
}
