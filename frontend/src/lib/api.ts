export type Finding = { question: string; answer: string };

export type ResearchResponse = {
  query: string;
  sub_questions: string[];
  findings: Finding[];
  report: string;
  paid_by: string;
};

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export const EXPLORER_BASE = "https://testnet.explorer.perawallet.app/tx";

/** Fallback demo payload so the flow stays demoable before the backend URL is wired up. */
function demoResponse(query: string): ResearchResponse {
  const subs = [
    `What is the current state of "${query}"?`,
    `Which players, technologies or datasets matter most for "${query}"?`,
    `What are the risks, open questions and near-term outlook for "${query}"?`,
  ];
  return {
    query,
    sub_questions: subs,
    findings: subs.map((q, i) => ({
      question: q,
      answer:
        [
          "Baseline conditions are well documented across primary sources, with steady growth reported over the last four quarters and no material contradictions between the leading datasets.",
          "A small group of incumbents accounts for most measurable activity, while a long tail of newer entrants drives the majority of experimentation and published research.",
          "The main risks are regulatory ambiguity and concentration of supply. Near-term outlook is cautiously positive, contingent on continued investment and clearer standards.",
        ][i] ?? "No findings returned.",
    })),
    report: `## Executive summary\n\n${query}\n\nAcross the three parallel research tracks, the evidence converges on a consistent picture: the space is maturing quickly, adoption is broadening beyond early experimentation, and the remaining friction is structural rather than technical.\n\n## Key findings\n\n1. Baseline activity has grown steadily and is well supported by primary sources.\n2. Market structure is concentrated at the top, with innovation coming from the long tail.\n3. Regulatory clarity is the single largest determinant of the next 12 months.\n\n## Recommendation\n\nTreat this as a fast-moving but legible area. Prioritise partnerships with established players for reliability, while monitoring the long tail for capability step-changes.`,
    paid_by: "DEMO7XKQ2NHVW4YB3RSTUVWXYZ234567ABCDEFGHIJKLMNOPQ",
  };
}

export async function runResearch(query: string): Promise<ResearchResponse> {
  if (!API_BASE_URL) {
    await new Promise((r) => setTimeout(r, 6500));
    return demoResponse(query);
  }
  const res = await fetch(`${API_BASE_URL}/research`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as ResearchResponse;
}

export async function checkHealth(): Promise<boolean> {
  if (!API_BASE_URL) return true;
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
