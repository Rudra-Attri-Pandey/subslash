# Journal

Append-only. One entry per visit, newest at the bottom. Date, worker, what
changed, and anything the next worker needs to know.

## 2026-12-12 - room opened, agent entry points added

Worker: OpenCode agent

- Added `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `llms.txt` and this journal.
- Added `ROOM.md` with 10 board rows.
- Added the pull request template and a short agent section in `README.md`.
- Expanded `SKILL.md` with the keyless mode, supported inputs, size cap, route
  table and verification steps.
- Verified: clean tree at `a95d4ea`, CI green, and
  `node --test test/api.test.cjs` passes 1/1 with no AI key.
- Note: the app is stateless by design; no scan data was written during this
  visit.

Next worker: SS-001 and SS-002 are mechanical. SS-003 and SS-004 protect data
and upload behavior that nothing currently tests. SS-008 is the useful
refactor if you want a real scan test without a network key. Do not commit
`.env`, real statements or uploads.
