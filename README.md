# NexVerse – Multi-Agent Research API

A **pay-per-use AI research platform** built on the x402 blockchain payment standard and Algorand TestNet.

## 🚀 Live Demo
- **Frontend**: https://frontend-phi-five-29.vercel.app
- **Backend**: https://backend-ten-zeta-88.vercel.app

## 🏗️ Architecture

```
frontend/   → React + TanStack Router (Vercel)
backend/    → FastAPI + Multi-Agent Pipeline (Vercel Serverless)
```

## 🤖 How It Works

1. User submits a research query on the frontend
2. Backend signs & broadcasts a **USDC microtransaction** on Algorand TestNet (x402 protocol)
3. Three AI agents run in parallel (Groq / Llama 3.3 70B):
   - **Planner** — breaks query into sub-questions
   - **Researcher** — answers each sub-question independently
   - **Synthesizer** — merges answers into a structured report
4. Research report + blockchain txid returned to the user

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TanStack Router, Vite |
| Backend | FastAPI (Python) |
| AI Agents | Groq (Llama 3.3 70B) |
| Blockchain | Algorand TestNet |
| Payment Protocol | x402 (USDC ASA) |
| Deployment | Vercel (Frontend + Backend) |

## ⚙️ Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
cp env.example .env  # fill in your keys
uvicorn main:app --host 0.0.0.0 --port 4021
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔑 Required Environment Variables

### Backend
```
GROQ_API_KEY=your_groq_api_key
AVM_ADDRESS=your_algorand_wallet_address
CLIENT_MNEMONIC=your_25_word_algorand_mnemonic
FACILITATOR_URL=https://x402.org/facilitator
```

### Frontend
```
VITE_API_BASE_URL=https://backend-ten-zeta-88.vercel.app
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/research` | Run research (pays via Algorand) |
| GET | `/history` | Last 20 research requests |
