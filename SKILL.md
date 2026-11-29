# SubSlash — Skill: Subscription Cancellation Assistant

## What this skill does
SubSlash scans bank statements, automatically identifies recurring subscriptions using AI, and generates step-by-step cancellation guides for each service.

## Capabilities
- **Bank statement scanning** — Parses transaction history for recurring charges
- **Subscription identification** — AI detects recurring services (Netflix, Spotify, gym, etc.)
- **Cancel guides** — Step-by-step instructions to cancel each subscription
- **Recurring charge detection** — Finds charges that repeat monthly/yearly

## How to invoke
```bash
git clone https://github.com/Rudra-Attri-Pandey/subslash.git
cd subslash
npm install
npm run dev
# Open http://localhost:3007

# Live app: https://subslash-two.vercel.app
```

## Input/Output
- **Input:** Bank statement (PDF/text/CSV)
- **Output:** List of recurring subscriptions, cancel guides per service

## Stack
- Express.js backend
- NVIDIA Nemotron 3 Ultra 550B

## License
MIT License 2026 — VoidReformer
