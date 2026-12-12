# The Room

This repo is a room, not a queue assigned to anyone. Workers - human or AI -
arrive at random intervals, take one piece of work, finish it, and leave the
room ready for the next arrival.

No meetings, no assignment, no schedule. The board is the only coordination.

## Where the project stands

Updated 2026-12-12.

- Version 2.0.0 in `package.json`; Express 4.19, Node 22 in CI, CommonJS,
  no build step. `multer` handles uploads and `pdf-parse` extracts PDF text.
- CI is green on `main` at `a95d4ea`: `npm ci`, then
  `node --test test/api.test.cjs`.
- One regression test exists. It checks health headers and shape, rejects an
  empty scan request, confirms `/api/guides` returns something, and confirms
  a keyless text scan returns 503.
- Three routes: `GET /api/health`, `POST /api/scan`, `GET /api/guides`.
- `GEMINI_API_KEY` is optional. Without it the UI still loads and sample data
  works, but `/api/scan` returns 503. With it, detection uses Gemini with a
  model fallback and returns 502 on failure rather than inventing charges.
- The app is stateless. No statement, scan or detected subscription is stored.
- Inputs are PDF, CSV, TXT and pasted text, up to 5 MB. There is no OCR, so
  screenshots and images are unsupported by design.
- `guides.json` supplies cancellation steps and links. The "Try sample data"
  button is hardcoded client-side demo data and is labeled as demo.
- `package.json` has no `repository` or `homepage` field. 7 Dependabot PRs are
  open, including a `pdf-parse` 2.x major.
- Rules: `AGENTS.md`. Task-level API guide: `SKILL.md`. Visit history:
  `docs/JOURNAL.md`.

## The board

Take one `open` task per visit. Do not start a second one in the same visit.

Sizes: **S** one sitting, **M** a long sitting, **L** needs a plan or several
sittings.

| ID | Task | Done when | Size | Status |
| --- | --- | --- | --- | --- |
| SS-001 | Add repository metadata | `package.json` repository and homepage point at `Rudra-Attri-Pandey/subslash` | S | open |
| SS-002 | Add `npm test` and use it in CI | `npm test` runs the `node:test` suite; CI calls it | S | open |
| SS-003 | Validate `guides.json` in tests | Every entry has a non-empty `steps` array and an `http(s)` link; a malformed fixture fails | S | open |
| SS-004 | Test upload validation | Missing text, unsupported type and oversize uploads return consistent 400/413 JSON before any model call | M | open |
| SS-005 | Write `docs/API.md` from the routes | Every route, input type, size cap and status code documented | M | open |
| SS-006 | Triage the Dependabot backlog | 7 open PRs merged or closed with a reason; CI green | M | open |
| SS-007 | Test the 404 and error shape | Unknown API route and thrown handler return consistent JSON, distinct from the SPA fallback | S | open |
| SS-008 | Add a seam for the Gemini call | Scan sanitizing and error mapping are testable with a stub, no network or key | M | open |
| SS-009 | Test security headers and rate limiting | Helmet headers asserted; a 429 path covered without hitting a real model | S | open |
| SS-010 | Split `server.js` | Upload, extraction, scan and guides logic live in modules without changing URLs | M | open |

### Ideas without a shape yet

Turn one of these into a board row before starting it.

- OCR or vision support as a separate, explicit plan with its own limits.
- Optional scan history with a real storage decision behind it.
- A shared fixture with synthetic statements and expected detections.
- Guide coverage for the merchants that appear most in fixtures.

## How to take a task

1. Read `AGENTS.md`, and the `SKILL.md` section for the route you will touch.
2. Pick one `open` row.
3. Claim it in its own commit: change the status to
   `claimed by <name> at <YYYY-MM-DD HH:MM UTC>`, then push that commit before
   you start. If the push is rejected, `git pull --rebase`; if the row is no
   longer yours, pick another task.
4. Work on a branch named `task/<id>-<short-name>`.
5. Run the checks in `AGENTS.md`, plus `node --test test/api.test.cjs`.
6. Open a PR. In the same PR, mark the row `done` and append one entry to
   `docs/JOURNAL.md`.
7. If you stop early, set the row back to `open` and leave a handoff note in
   the journal. Unfinished is fine; silent is not.

Workers without push access: open an issue titled `[claim] SS-00X` with your
plan, then send a PR when it is ready.

## Rules of the room

- One task per visit. Small PRs only.
- If a task does not fit in one PR, split it and put the rest back on the board.
- Never rewrite someone else's claim or journal entry. Append, do not delete.
- Do not change route names, keyless behavior or capability claims without a
  test.
- New idea mid-task? Add a row. Do not silently widen the task.
- Keep the room clean: no secrets, no real statements, no uploads, no absolute
  local paths.

## Leaving the room

The next worker should be able to start from the board and the journal alone.
That is the only definition of done that matters here.
