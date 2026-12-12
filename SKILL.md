# subslash - Application guide

Analyze a bank statement for recurring charges with Gemini when configured.
Cancellation guides come from a local `guides.json` file. The app is stateless:
nothing is stored, and there is no automatic cancellation. Use synthetic
statements only.

## Local usage

```bash
npm install
npm start
```

Default port: 3012, or the first free port in 3012-3099. No build step.
Express.js backend. Existing package manifest declares ISC; licensing terms are
unchanged.

`GEMINI_API_KEY` is optional. Without it the UI still loads and the labeled
"Try sample data" demo works, but `POST /api/scan` returns 503 and invents
nothing. With it, detection uses Gemini with a model fallback and returns 502
on failure.

Supported inputs are PDF text extraction, CSV, TXT and pasted text, up to 5 MB.
There is no OCR or vision support, so screenshots and images are not accepted.

## API

- `GET /api/health` -> `{ ok, mode: "ai"|"keyless", ai, simulated: false }`
- `POST /api/scan` -> `{ subscriptions, total_monthly, ai: true, simulated:
  false }`; accepts JSON `{ text }` or multipart `file`. Empty input is 400,
  keyless is 503, model failure is 502.
- `GET /api/guides` -> the cancellation directory from `guides.json`

## Verify

```bash
node --test test/api.test.cjs
```

The suite boots the app on a random port and needs no network or AI key. It
covers health, empty-scan validation, guides and the keyless 503. There is no
`npm test` script yet.
