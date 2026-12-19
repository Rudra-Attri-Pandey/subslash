# SubSlash — AI Subscription Killer (real backend)

[![CI](https://github.com/Rudra-Attri-Pandey/subslash/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Rudra-Attri-Pandey/subslash/actions/workflows/ci.yml)

**AI subscription management tool for detecting recurring bank statement charges and generating actionable cancellation guides.**

> **[Open the live app →](https://subslash-two.vercel.app)**
>
> Free to use, no signup. This repo is the source; the deployment runs on Vercel's free tier.

Scan bank statements, automatically identify recurring subscriptions with Gemini, and get step-by-step cancel guides.

---

## Working on this repo (humans and agents)

This repo is a room: take one task from the board, finish it, and leave the
journal entry that helps the next worker.

- [`AGENTS.md`](AGENTS.md) - rules, layout and commands
- [`SKILL.md`](SKILL.md) - task-level API and usage guide
- [`ROOM.md`](ROOM.md) - current state, board and claim protocol
- [`docs/JOURNAL.md`](docs/JOURNAL.md) - append-only visit history

Verify a change with `node --test test/api.test.cjs`. Claude Code and Gemini
CLI/Antigravity load `CLAUDE.md` and `GEMINI.md`; other agents can start from
`llms.txt`.

---

## Run

```bash
npm install
npm start        # serves http://localhost:3012 (or first free 30xx port)
```

Configure AI via environment (copy `.env.example` to `.env`):

```bash
GEMINI_API_KEY=your-key-here
```

Open `http://localhost:3012` in a browser.

## API

| Endpoint        | Method | Description |
|-----------------|--------|-------------|
| `/api/health`   | GET    | `{ ok, mode: "ai" \| "keyless", ai, simulated: false }` |
| `/api/scan`     | POST   | JSON `{"text": "..."}` **or** multipart `file` (PDF/CSV/TXT, ≤5MB). Returns `{ subscriptions: [{name, amount, currency, cycle, category, confidence}], total_monthly, ai: true, simulated: false }` |
| `/api/guides`   | GET    | Cancel guides served from `guides.json` |

Errors are honest: empty input → `400`, keyless scan → `503` (nothing invented), AI failure → `502`.

## Honest capability list

- ✅ REAL: statement text extraction (PDF via `pdf-parse`, CSV/TXT direct), Gemini detection with model fallback (`gemini-3.8-flash` → `gemini-3.5-flash-lite`), strict JSON schema + server-side sanitizing, cancel guides from `guides.json` via `/api/guides`, XSS-safe rendering (`escapeHtml`, `textContent`, `http(s)`-only links).
- 🧪 DEMO ONLY: "Try sample data" button shows hardcoded subscriptions, clearly labeled, no backend needed.
- ❌ NOT real: image/screenshot statements (no OCR/vision — upload PDF/CSV/TXT or paste text), one-click cancellation (guides + links only), scan persistence (stateless — nothing is stored; add a DB if you need history).
- 🔑 Keyless mode: the UI loads and sample data works, but `/api/scan` returns `503` until `GEMINI_API_KEY` is set.

## Deploy (Vercel)

`vercel.json` routes everything to `server.js` (`@vercel/node`). Set `GEMINI_API_KEY` in the project environment variables.

---

## Technical blueprint (original)

```mermaid
graph TD
    A[User uploads Statement PDF/CSV/TXT or pastes text] -->|POST /api/scan| B[Express server]
    B -->|Extract text| C[Gemini Flash JSON mode]
    C -->|Subscriptions JSON| B
    B -->|Join cancel guides| B
    B -->|Return payload| D[Dashboard]
    D -->|Guide cancel redirection| E[Cancellation Portal]
```

`guides.json` holds the cancellation directory (`{ "Merchant": { "steps": [...], "link": "..." } }`) — edit it to add merchants; no client change needed.

---

## Launch readiness check (18 Dec 2026)

- **Live app:** https://subslash-two.vercel.app
- **Source:** https://github.com/Rudra-Attri-Pandey/subslash
- **Screenshots:** ![Dashboard](docs/screenshots/dashboard.png)

  _Genuine capture of this app running against synthetic data during the launch audit on 18 Dec 2026; not a mockup. Promotional graphics are stored separately and labeled as promotional._
- **Tests:** `npm install` then `node --test test/api.test.cjs`. The same command runs in CI on every push.
- **Deployment status:** the CORS/auth remediation in this branch is **not yet deployed to production**. Local and CI results are local evidence only; hosted verification is pending a redeploy.

- **Verified locally:** statement text upload/extraction and `POST /api/scan` AI detection work only with `GEMINI_API_KEY`. In keyless mode `/api/scan` returns an honest `503` and the "Try sample data" view is labeled as local demo data only.
- **No persistence and no export:** scans are stateless; there is no export/download endpoint.
- **Fixed in this change:** mobile horizontal overflow at 360/390/768 px across dashboard, sample results, cancel modal, and workflow states (grid items constrained; subscription rows/actions wrap; regression test added).
- **Known limitations:** hosted AI scan latency is flaky (observed timeouts at 45 s and 110 s, and one slow success at 68.6 s) and is under investigation. Hosted verification is pending redeploy.
