import os
import sys
import asyncio

# Add parent directory to path so imports work
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import algosdk
from algosdk import mnemonic as alg_mnemonic
from algosdk.v2client.algod import AlgodClient

load_dotenv()

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
MNEMONIC     = os.getenv("CLIENT_MNEMONIC")
AVM_ADDRESS  = os.getenv("AVM_ADDRESS")          # server wallet (receives payment)
ALGOD_URL    = "https://testnet-api.algonode.cloud"
USDC_ASA_ID  = 10458941
PAYMENT_AMT  = 50000   # 0.05 USDC in micro-USDC (6 decimals)

if MNEMONIC:
    _private_key   = alg_mnemonic.to_private_key(MNEMONIC)
    CLIENT_ADDRESS = algosdk.account.address_from_private_key(_private_key)
    print(f"[NexVerse] Payer wallet: {CLIENT_ADDRESS}")
else:
    _private_key   = None
    CLIENT_ADDRESS = None
    print("[NexVerse] WARNING: CLIENT_MNEMONIC not set!")

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(title="NexVerse Research API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://frontend-phi-five-29.vercel.app",
        "http://localhost:3000",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _submit_payment_sync() -> str:
    """Sign and broadcast the USDC payment to Algorand TestNet. Returns txid."""
    from algosdk import transaction

    if not AVM_ADDRESS:
        raise ValueError("AVM_ADDRESS env var not set on Vercel")

    algod = AlgodClient("", ALGOD_URL)
    sp = algod.suggested_params()
    sp.flat_fee = True
    sp.fee = sp.min_fee

    txn = transaction.AssetTransferTxn(
        sender=CLIENT_ADDRESS,
        sp=sp,
        receiver=AVM_ADDRESS,
        amt=PAYMENT_AMT,
        index=USDC_ASA_ID,
    )
    signed = txn.sign(_private_key)
    txid   = algod.send_transaction(signed)
    print(f"[NexVerse] Payment submitted – txid: {txid}")
    return txid


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.post("/research")
async def research(request: Request):
    try:
        if not MNEMONIC or not _private_key:
            return JSONResponse({"error": "CLIENT_MNEMONIC not configured"}, status_code=500)

        # Parse request body
        try:
            body = await request.json()
        except Exception:
            body = {}

        query = body.get("query", "").strip()
        if not query or len(query) < 5:
            return JSONResponse({"error": "query must be at least 5 characters"}, status_code=400)

        # Step 1: Submit payment on-chain
        try:
            txid = await asyncio.to_thread(_submit_payment_sync)
        except Exception as e:
            import traceback; traceback.print_exc()
            return JSONResponse({"error": f"Payment failed: {e}"}, status_code=402)

        # Step 2: Run the multi-agent research pipeline directly
        try:
            from agents import run_research
            result = await run_research(query)
        except Exception as e:
            import traceback; traceback.print_exc()
            return JSONResponse({"error": f"Research failed: {e}"}, status_code=500)

        # Step 3: Persist to DB
        try:
            from database import log_request
            log_request(query=result.query, report=result.report, paid_by=CLIENT_ADDRESS)
        except Exception:
            pass  # non-fatal

        return JSONResponse({
            "query":         result.query,
            "sub_questions": result.sub_questions,
            "findings":      [
                {"question": f["question"] if isinstance(f, dict) else f.question,
                 "answer":   f["answer"]   if isinstance(f, dict) else f.answer}
                for f in result.findings
            ],
            "report":        result.report,
            "paid_by":       CLIENT_ADDRESS,
            "txid":          txid,
        })

    except Exception as e:
        # Top-level catch — ensures CORS headers are always present on response
        import traceback; traceback.print_exc()
        return JSONResponse({"error": f"Unexpected error: {e}"}, status_code=500)


@app.get("/health")
async def health_check():
    return {"status": "ok", "payer": CLIENT_ADDRESS, "receiver": AVM_ADDRESS}


@app.get("/history")
async def history():
    try:
        from database import get_recent_history
        return {"history": get_recent_history(20)}
    except Exception as e:
        return {"history": [], "error": str(e)}
