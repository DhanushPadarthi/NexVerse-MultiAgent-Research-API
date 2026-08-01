"""
Multi-Agent Research pipeline.

Three lightweight "agents" collaborate on a single research query:

  1. Planner    - breaks the query into 2-4 concrete sub-questions.
  2. Researcher - answers each sub-question independently (runs in parallel).
  3. Synthesizer - merges all sub-answers into one coherent report.

Each agent is just a distinctly-prompted call to the same underlying model.
This keeps the demo reliable (no external search dependency required) while
still genuinely showing multi-agent collaboration for the judges.
"""

import asyncio
import os
from dataclasses import dataclass, field

from dotenv import load_dotenv
load_dotenv()

from groq import AsyncGroq

_client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))
_MODEL = "llama-3.3-70b-versatile"


@dataclass
class ResearchResult:
    query: str
    sub_questions: list[str] = field(default_factory=list)
    findings: list[dict] = field(default_factory=list)  # [{question, answer}]
    report: str = ""


async def _ask(system: str, user: str) -> str:
    try:
        resp = await _client.chat.completions.create(
            model=_MODEL,
            max_tokens=800,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.3,
        )
        return resp.choices[0].message.content or ""
    except Exception as e:
        print(f"Groq API Error: {e}")
        return f"Error: {e}".strip()


async def plan(query: str) -> list[str]:
    """Agent 1: Planner - break the query into sub-questions."""
    raw = await _ask(
        system=(
            "You are a research planner. Given a topic, output 3 focused "
            "sub-questions that together cover it well. Output ONLY the "
            "3 questions, one per line, no numbering, no extra text."
        ),
        user=query,
    )
    questions = [q.strip("-• \t") for q in raw.splitlines() if q.strip()]
    return questions[:3] or [query]


async def research_one(question: str) -> dict:
    """Agent 2: Researcher - answer a single sub-question concisely."""
    answer = await _ask(
        system=(
            "You are a research analyst. Answer the question factually and "
            "concisely in 3-5 sentences. If you are not certain of a fact, "
            "say so rather than inventing specifics."
        ),
        user=question,
    )
    return {"question": question, "answer": answer}


async def synthesize(query: str, findings: list[dict]) -> str:
    """Agent 3: Synthesizer - merge findings into one coherent report."""
    findings_text = "\n\n".join(f"Q: {f['question']}\nA: {f['answer']}" for f in findings)
    return await _ask(
        system=(
            "You are a synthesis editor. Combine the following research "
            "notes into a single, well-organized report (use short "
            "headings). Do not just concatenate - actually merge overlapping "
            "points and keep it under 350 words."
        ),
        user=f"Original query: {query}\n\nResearch notes:\n{findings_text}",
    )


async def run_research(query: str) -> ResearchResult:
    """Full pipeline: Plan -> Research (parallel) -> Synthesize."""
    result = ResearchResult(query=query)

    result.sub_questions = await plan(query)

    # Researcher agents run concurrently - this is the "multi-agent" part
    # that's visible in the demo (call it out live: show timing).
    result.findings = await asyncio.gather(
        *(research_one(q) for q in result.sub_questions)
    )

    result.report = await synthesize(query, result.findings)
    return result
