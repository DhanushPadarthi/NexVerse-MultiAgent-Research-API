"""
Demo client: simulates an AI agent calling the paid /research endpoint.

This is what you run LIVE during your judging demo. It shows the full x402
loop on screen:
  1. First call -> server returns 402 Payment Required
  2. httpx x402 transport automatically builds + signs an Algorand payment
  3. Retried request succeeds -> research report is returned

Usage:
    python client_demo.py "impact of AI agents on e-commerce"

Requires a funded Algorand TestNet wallet (see AlgoKit guide Ch. 7-8) and its
mnemonic set as CLIENT_MNEMONIC in your .env file. NEVER commit a real mnemonic.
"""

import asyncio
import os
import sys

import algosdk
import httpx
from dotenv import load_dotenv

from x402 import x402Client
from x402.http.clients.httpx import x402HttpxClient
from x402.mechanisms.avm.exact.register import register_exact_avm_client

load_dotenv()

API_URL = os.getenv("API_URL", "http://localhost:4021")
MNEMONIC = os.getenv("CLIENT_MNEMONIC")

if not MNEMONIC:
    raise ValueError(
        "Set CLIENT_MNEMONIC in your .env to a funded Algorand TestNet "
        "wallet's 25-word mnemonic (this is your DEMO wallet, not your "
        "personal one)."
    )


class AlgorandSigner:
    """Minimal signer implementing the ClientAvmSigner protocol via algosdk."""

    def __init__(self, mnemonic: str):
        self._private_key = algosdk.mnemonic.to_private_key(mnemonic)
        self.address = algosdk.account.address_from_private_key(self._private_key)

    def sign_transactions(self, txn_group: list) -> list:
        return [txn.sign(self._private_key) for txn in txn_group]


async def main() -> None:
    query = " ".join(sys.argv[1:]) or "impact of AI agents on e-commerce"

    signer = AlgorandSigner(MNEMONIC)
    
    x402 = x402Client()
    register_exact_avm_client(x402, signer=signer)

    async with x402HttpxClient(x402_client=x402, base_url=API_URL) as client:
        print(f"Requesting research report for: {query!r}")
        print("(first attempt will hit 402, client will auto-pay and retry)\n")

        resp = await client.post("/research", json={"query": query})
        resp.raise_for_status()
        data = resp.json()

        print("=" * 60)
        print("SUB-QUESTIONS:")
        for q in data["sub_questions"]:
            print(f"  - {q}")
        print("\nREPORT:\n")
        print(data["report"])
        print("=" * 60)
        print(f"\nPaid by: {data.get('paid_by')}")


if __name__ == "__main__":
    asyncio.run(main())
