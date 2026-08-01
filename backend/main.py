"""
NexVerse Multi-Agent Research API
-----------------------------------
A pay-per-request research API for AI agents, built on Algorand's x402
payment standard.

Flow:
  1. A client (human or AI agent) POSTs a query to /research.
  2. If unpaid, x402 middleware responds with HTTP 402 + payment terms.
  3. The client attaches an X-Payment header (signed Algorand USDC payment)
     and retries.
  4. The facilitator verifies + settles the payment on Algorand TestNet.
  5. Only then does the request reach our handler, which runs the
     Planner -> Researcher(s) -> Synthesizer multi-agent pipeline and
     returns a report.

Run:
    uvicorn main:app --host 0.0.0.0 --port 4021
"""

import os, sys
# Allow imports from the parent directory (agents.py, database.py live there)
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import init_db, log_request, get_recent_history

from x402.http import FacilitatorConfig, HTTPFacilitatorClient, PaymentOption
from x402.http.middleware.fastapi import PaymentMiddlewareASGI
from x402.http.types import RouteConfig
from x402.mechanisms.avm.exact import ExactAvmServerScheme
from x402.server import x402ResourceServer

from agents import run_research

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

AVM_ADDRESS = os.getenv("AVM_ADDRESS")
if not AVM_ADDRESS:
    raise ValueError(
        "AVM_ADDRESS is required. Copy env.example to .env and set your "
        "Algorand TestNet wallet address."
    )

# The x402.org facilitator supports Algorand TestNet using this 32-char CAIP-2.
# NOTE: The full base64 hash (with /cOUJOiI=) is NOT registered on the facilitator.
AVM_NETWORK = "algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDe"
FACILITATOR_URL = os.getenv("FACILITATOR_URL", "https://x402.org/facilitator")

# ---------------------------------------------------------------------------
# Request / response schemas
# ---------------------------------------------------------------------------


class ResearchRequest(BaseModel):
    query: str = Field(..., min_length=5, max_length=1000)


class Finding(BaseModel):
    question: str
    answer: str


class ResearchResponse(BaseModel):
    query: str
    sub_questions: list[str]
    findings: list[Finding]
    report: str
    paid_by: str | None = None


# ---------------------------------------------------------------------------
# App & x402 middleware setup
# ---------------------------------------------------------------------------

init_db()

app = FastAPI(title="NexVerse Multi-Agent Research API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

facilitator = HTTPFacilitatorClient(FacilitatorConfig(url=FACILITATOR_URL))
server = x402ResourceServer(facilitator)
server.register(AVM_NETWORK, ExactAvmServerScheme())

routes = {
    # Every call to /research costs $0.05 USDC on Algorand TestNet.
    "POST /research": RouteConfig(
        accepts=PaymentOption(
            scheme="exact",
            pay_to=AVM_ADDRESS,
            price="$0.05",
            network=AVM_NETWORK,
        ),
        mime_type="application/json",
        description="Multi-agent research report generation",
    ),
}

app.add_middleware(PaymentMiddlewareASGI, routes=routes, server=server)

# ---------------------------------------------------------------------------
# Route handlers
# ---------------------------------------------------------------------------


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Free endpoint - use this to prove the server is alive during the demo."""
    return {"status": "ok"}


@app.post("/research", response_model=ResearchResponse)
async def research(payload: ResearchRequest, request: Request) -> ResearchResponse:
    """
    Paid endpoint. By the time this function runs, the x402 middleware has
    already verified payment - if you're in here, someone paid.
    """
    try:
        result = await run_research(payload.query)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise

    payment_payload = getattr(request.state, "payment_payload", None)
    paid_by = None
    if payment_payload:
        paid_by = payment_payload.payload.get("from", "unknown")

    response = ResearchResponse(
        query=result.query,
        sub_questions=result.sub_questions,
        findings=[Finding(**f) for f in result.findings],
        report=result.report,
        paid_by=paid_by,
    )

    log_request(query=response.query, report=response.report, paid_by=response.paid_by)

    return response


@app.get("/history")
async def get_history():
    """Returns the last 20 paid requests."""
    return {"history": get_recent_history(20)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 4021)))
