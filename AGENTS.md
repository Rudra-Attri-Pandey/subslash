# AGENTS.md

Guidance for AI coding agents working on SubSlash.

## What this is

SubSlash is a single-process Express application (ISC) that accepts a bank
statement as PDF, CSV or TXT, or as pasted text, and asks Gemini to find
recurring subscription charges. It returns detected subscriptions plus
cancellation guides read from `guides.json`. It is stateless: nothing is
stored. There is no auth and no OCR.

## Start here

Contributing at random? `ROOM.md` holds the live board, the claim protocol and
the current state. This file holds the rules you must follow while you work.
Task-level usage lives in `SKILL.md`.

## Hard constraints

- Node 22 is what CI runs. CommonJS (`require`) only, no build step.
- Keyless mode is a supported product state: the UI loads and the labeled
  sample data works, but `POST /api/scan` returns an honest 503. Never fake a
  scan, a subscription or a confidence score.
- The "Try sample data" button is client-side demo data and must stay clearly
  labeled as demo. Do not make the server return it as a real result.
- No OCR or vision. Supported inputs are PDF text extraction, CSV, TXT and
  pasted JSON text, up to 5 MB. Do not claim screenshot support.
- No persistence. Scans are not stored. Do not add a database or upload
  retention unless the board says so.
- `guides.json` is data, not code. Every entry needs a `steps` array and an
  `http(s)` link. Adding a merchant there must not require a client change.
- `server.js` owns the routes. Do not rename or reshape them without updating
  `README.md`, `SKILL.md` and the tests.
- Never commit `.env`, `.env.local`, uploaded statements, `data/`, logs or
  `node_modules/`. Use synthetic statements only.
- One Express process and no new frameworks.

## Layout

- `server.js` - Express app, upload handling, Gemini call, guides route
- `app.js`, `index.html`, `styles.css` - the single-page UI and sample data
- `guides.json` - cancellation directory keyed by merchant name
- `test/api.test.cjs` - `node:test` HTTP regression suite
- `SKILL.md` - task-level API guide; `CLAUDE.md`, `GEMINI.md` and `llms.txt`
  are thin entry points - change this file or `SKILL.md`, not them

## Commands

```bash
npm install
npm start
# http://localhost:3012, or the first free port in 3012-3099

node --test test/api.test.cjs
```

There is no `npm test` script yet (board task SS-002). CI runs `npm ci` and
the `node --test` line above on Node 22. The suite needs no network and no AI
key; it exercises health, validation, guides and the keyless 503.

## Style rules

- CommonJS, two-space indent, single quotes; match the file you edit.
- Validate uploads and bodies at the route boundary and return JSON errors.
- Do not log secrets, API keys, statement contents or extracted charges.
- New routes need a test in `test/api.test.cjs` that boots the app on port 0.
- Keep changes focused. Put follow-up ideas on the board instead of widening
  the task.

## Before committing

- `node --test test/api.test.cjs` passes
- The app starts with no AI key and `GET /api/health` reports
  `mode: "keyless"`, `ai: false`, `simulated: false`
- `POST /api/scan` returns 503 without a key and invents nothing
- `git status` shows no `.env`, uploads, logs or `node_modules`
- The board row is updated in `ROOM.md` and an entry is appended to
  `docs/JOURNAL.md`

## Launch remediation (18 Dec 2026)

- Launch remediation (18 Dec 2026): same-origin browser CORS is accepted on any deployment host; `CORS_ORIGINS` is only a cross-origin allowlist and disallowed state-changing requests get HTTP 403 (not 500). Keyless `/api/scan` returns an honest 503; sample data is labeled demo only; there is no export endpoint. Hosted AI latency is under investigation. Production verification is pending redeploy.
- Run `node --test test/api.test.cjs` before committing API changes; tests set `CORS_ORIGINS` explicitly for the CORS regression test.
