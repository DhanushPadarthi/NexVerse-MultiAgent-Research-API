"""
NexVerse BFF (Backend-for-Frontend)
--------------------------------------
Sits between the React frontend (port 8080) and the x402-gated backend (port 4021).
Handles x402 payment signing on behalf of the user's test wallet so the browser
doesn't need access to private keys.

Run:
    python bff.py
"""

import os
import base64
import asyncio
import uvicorn
import algosdk
from algosdk import encoding as alg_encoding, mnemonic as alg_mnemonic
from algosdk.v2client.algod import AlgodClient
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import httpx
import json

# Load .env from the project root (one level up from backend/)
_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(_root, ".env"))

MNEMONIC = os.getenv("CLIENT_MNEMONIC")
API_URL  = "http://localhost:4021"

ALGOD_URL     = "https://testnet-api.algonode.cloud"
AVM_NETWORK   = "algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDe"
USDC_ASA_ID   = 10458941     # USDC on Algorand TestNet

if not MNEMONIC:
    raise ValueError("Set CLIENT_MNEMONIC in your .env file (project root)")

_private_key = alg_mnemonic.to_private_key(MNEMONIC)
CLIENT_ADDRESS = algosdk.account.address_from_private_key(_private_key)

print(f"[BFF] Client address: {CLIENT_ADDRESS}")


# ---------------------------------------------------------------------------
# Manual x402 payment signing helper
# ---------------------------------------------------------------------------

def sign_payment_manually(payment_header_b64: str) -> str:
    """
    Given the base64-encoded payment-required header from the backend,
    build a signed Algorand USDC transaction and return the X-PAYMENT header.

    This runs synchronously (blocking) and must be called via asyncio.to_thread().
    """
    import json

    # Decode the payment-required header
    payment_info = json.loads(base64.b64decode(payment_header_b64))
    accepts = payment_info.get("accepts", [])

    # Find the Algorand exact payment option
    algo_opt = None
    for opt in accepts:
        if opt.get("scheme") == "exact" and "algorand" in opt.get("network", ""):
            algo_opt = opt
            break

    if not algo_opt:
        raise ValueError(f"No Algorand payment option found in: {accepts}")

    pay_to     = algo_opt["payTo"]
    amount     = int(algo_opt["amount"])       # in USDC micro-units (6 decimals)
    asset_id   = int(algo_opt.get("asset", USDC_ASA_ID))
    fee_payer  = algo_opt.get("extra", {}).get("feePayer")

    # Fetch suggested params from Algorand TestNet
    algod = AlgodClient("", ALGOD_URL)
    sp = algod.suggested_params()
    sp.flat_fee = True

    from algosdk import transaction

    txns = []
    payment_index = 0

    if fee_payer:
        # 2-txn group: fee payer txn (unsigned) + USDC transfer (signed by us)
        sp.fee = sp.min_fee * 2  # pooled fee

        fee_payer_txn = transaction.PaymentTxn(
            sender=fee_payer,
            sp=sp,
            receiver=fee_payer,
            amt=0,
        )
        sp2 = algod.suggested_params()
        sp2.flat_fee = True
        sp2.fee = 0  # fee covered by fee payer
        usdc_txn = transaction.AssetTransferTxn(
            sender=CLIENT_ADDRESS,
            sp=sp2,
            receiver=pay_to,
            amt=amount,
            index=asset_id,
        )
        txns = [fee_payer_txn, usdc_txn]
        payment_index = 1
    else:
        sp.fee = sp.min_fee
        usdc_txn = transaction.AssetTransferTxn(
            sender=CLIENT_ADDRESS,
            sp=sp,
            receiver=pay_to,
            amt=amount,
            index=asset_id,
        )
        txns = [usdc_txn]
        payment_index = 0

    # Assign group id
    gid = transaction.calculate_group_id(txns)
    for t in txns:
        t.group = gid

    # Sign only our transaction
    signed_txns = []
    for i, t in enumerate(txns):
        if i == payment_index:
            signed_txns.append(alg_encoding.msgpack_encode(t.sign(_private_key)))
        else:
            signed_txns.append(alg_encoding.msgpack_encode(t))  # unsigned

    # Build x402 payment payload
    payload = {
        "x402Version": 2,
        "payload": {
            "scheme": "exact",
            "network": AVM_NETWORK,
            "paymentGroup": signed_txns,
            "paymentIndex": payment_index,
        },
        "accepted": algo_opt,
        "resource": payment_info.get("resource"),
    }

    payload_b64 = base64.b64encode(json.dumps(payload).encode()).decode()
    return payload_b64


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(title="NexVerse BFF")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "bff ok"}


@app.post("/research")
async def research(req: Request):
    data  = await req.json()
    query = data.get("query", "")

    try:
        async with httpx.AsyncClient(timeout=30.0) as http:
            # Step 1: Hit backend without payment → expect 402
            resp1 = await http.post(f"{API_URL}/research", json={"query": query})
            print(f"[BFF] Step1 status: {resp1.status_code}")

            if resp1.status_code != 402:
                # Unexpected — return whatever we got
                if resp1.is_success:
                    return resp1.json()
                return JSONResponse(
                    status_code=resp1.status_code,
                    content={"error": "unexpected backend response", "detail": resp1.text[:300]},
                )

            # Step 2: Parse the payment-required header
            payment_header = resp1.headers.get("payment-required") or resp1.headers.get("PAYMENT-REQUIRED")
            if not payment_header:
                return JSONResponse(
                    status_code=502,
                    content={"error": "Backend 402 missing payment-required header"},
                )

            print(f"[BFF] Got 402, payment header present, signing payment...")

            # Step 3: Sign the payment (blocking algosdk call — run in thread)
            try:
                payment_b64 = await asyncio.to_thread(sign_payment_manually, payment_header)
            except Exception as e:
                import traceback; traceback.print_exc()
                return JSONResponse(
                    status_code=500,
                    content={"error": "Payment signing failed", "detail": str(e)},
                )

            print(f"[BFF] Payment signed, retrying backend...")

            # Step 4: Retry with PAYMENT-SIGNATURE header (x402 V2)
            resp2 = await http.post(
                f"{API_URL}/research",
                json={"query": query},
                headers={"PAYMENT-SIGNATURE": payment_b64, "Content-Type": "application/json"},
                timeout=180.0,   # research can take a while
            )
            print(f"[BFF] Step2 status: {resp2.status_code}")
            print(f"[BFF] Step2 headers: {dict(resp2.headers)}")

            if not resp2.is_success:
                print(f"[BFF] Error body: {resp2.text[:500]}")
                p_req_header = resp2.headers.get("payment-required") or resp2.headers.get("PAYMENT-REQUIRED")
                if p_req_header:
                    try:
                        decoded_reason = json.loads(base64.b64decode(p_req_header).decode('utf-8'))
                        print(f"[BFF] Backend payment-required info: {json.dumps(decoded_reason, indent=2)}")
                    except Exception as he:
                        print(f"[BFF] Failed to decode payment-required header: {he}")
                return JSONResponse(
                    status_code=resp2.status_code,
                    content={"error": "Backend research failed", "detail": resp2.text[:300]},
                )

            return resp2.json()

    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": "BFF error", "detail": str(e)},
        )


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=4022)
