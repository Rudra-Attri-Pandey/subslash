# GEMINI.md

SubSlash is an Express app (ISC) that scans a PDF, CSV or TXT bank statement,
or pasted text, for recurring subscription charges using Gemini, then joins the
results with cancellation guides from `guides.json`. It is stateless. Without
`GEMINI_API_KEY` the UI and labeled sample data still work, but `/api/scan`
returns an honest 503. There is no OCR and no auth.

Project instructions, layout and commands:

@./AGENTS.md

When you need to use the app rather than change it, load the API quick
reference:

@./SKILL.md

Verify any change with `node --test test/api.test.cjs`. The suite sets its own
env and needs no network or AI key.
