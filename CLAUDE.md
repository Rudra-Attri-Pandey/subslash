# CLAUDE.md

SubSlash is an Express app (ISC) that scans a PDF, CSV or TXT bank statement,
or pasted text, for recurring subscription charges using Gemini, then joins the
results with cancellation guides from `guides.json`. It is stateless. Without
`GEMINI_API_KEY` the UI and labeled sample data still work, but `/api/scan`
returns an honest 503. There is no OCR and no auth.

Repo rules, layout and commands live in `AGENTS.md` and are imported below.
Task-level usage lives in `SKILL.md`.

@AGENTS.md

@SKILL.md

## Quick check before you finish

```bash
npm ci
node --test test/api.test.cjs
```
