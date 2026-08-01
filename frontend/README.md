# NexVerse Research

Build a corporate-grade, polished web app called "NexVerse Research" — a

pay-per-use AI research tool. This is for a hackathon demo, so it needs to

look premium and trustworthy, not like a prototype.

BRAND / STYLE

- Clean, modern, corporate SaaS aesthetic (think Linear, Stripe, or Notion —

  confident whitespace, restrained color palette, no gradients-for-the-sake-of-it)

- Primary accent color: a deep blue or teal (something that reads "fintech/trust")

- Typography: clean sans-serif, strong hierarchy between headline and body

- Fully responsive, looks great on a laptop screen for a live demo

PAGES / FLOW

1. Landing / Home

   - Product name "NexVerse Research" with a one-line tagline: "Ask a

     question. Pay a few cents. Get an AI research report — settled

     instantly on Algorand."

   - A large, prominent search-style input: "What do you want researched?"

   - A "Generate Report" button

2. Payment step (after clicking Generate)

   - Show a clean payment card: "This report costs $0.05 USDC on Algorand

     TestNet"

   - A "Connect Wallet" button (Pera Wallet style) and a "Pay & Generate"

     button

   - Include a small toggle/link: "Demo mode (auto-pay with test wallet)"

     for reliable live demos — when enabled, skip manual wallet connect and

     show a brief "processing payment..." state instead

3. Agent pipeline status view (while waiting for the report)

   - Three-step animated progress indicator:

     Step 1: "Planning — breaking down your question"

     Step 2: "Researching — 3 agents working in parallel" (show 3 small

     parallel progress bars or cards to visually communicate concurrency)

     Step 3: "Synthesizing — combining findings into a report"

   - This should feel alive and premium, not just a spinner

4. Report view

   - Report title = the original question

   - A synthesized summary section (this is the main content, styled like a

     clean article/report)

   - A collapsible "Sub-questions & findings" section showing each of the 3

     sub-questions and their individual answers

   - A small footer card: "Paid via x402 on Algorand TestNet — [View

     transaction ↗]" linking out to an explorer URL

   - A "New Research" button to reset the flow

5. Small "How it works" info modal (triggered by a subtle "?" icon in the

   header)

   - 3-step plain-English explanation: 1) You ask a question, 2) Payment is

     automatically verified on Algorand via the x402 protocol, 3) AI agents

     research and synthesize your answer

TECHNICAL NOTES

- This frontend will call a backend REST API (I will provide the base URL

  separately) at:

  - POST {API_BASE_URL}/research  — body: { "query": string } — returns:

    { query, sub_questions: string[], findings: [{question, answer}],

    report: string, paid_by: string }

  - GET {API_BASE_URL}/health — for a small "system status: online" indicator

    somewhere unobtrusive (e.g., footer)

- Handle loading and error states gracefully (e.g., "Payment could not be

  verified, please try again" — no raw error dumps shown to the user)

- Do not hardcode any API keys or wallet secrets in the frontend — all

  payment logic and secrets live on the backend

- Keep state management simple (local component state is fine, no need for

  a global store)

Please build this as a complete, working app I can preview and iterate on.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/29830371-b4d0-453e-8cb0-eacab80ccf51).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
