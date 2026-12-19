const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
process.env.CORS_ORIGINS = 'https://allowed.example';
for (const key of ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','OMNIROUTE_API_KEY','GEMINI_API_KEY','SLACK_WEBHOOK_URL']) delete process.env[key];
test('health and invalid API request', async () => {
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const health = await fetch(base + '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('cache-control'), 'no-store');
    assert.equal(health.headers.get('x-powered-by'), null);

    const info = await health.json();
    assert.equal(info.ok, true);
    assert.equal(info.ai, false);
    const post = (body) => fetch(base + '/api/scan', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    const invalid = await post({});
    assert.equal(invalid.status,400);
    assert.ok((await invalid.json()).error);
    const guides=await fetch(base+'/api/guides'); assert.equal(guides.status,200); assert.ok((await guides.json()).guides); const unavailable=await post({text:'Example service 10 USD'}); assert.equal(unavailable.status,503);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});

test('mobile layout: subscription rows and grid items wrap at 360-768px', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
  assert.match(css, /\.dashboard-grid\s*>\s*\*\s*\{[^}]*min-width:\s*0/);
  assert.match(css, /\.sub-item\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(css, /\.sub-action\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?\.dashboard-grid\s*\{[^}]*grid-template-columns:\s*1fr/);
});
test('CORS rejects disallowed origins without permissive headers and allows same-origin / allowlisted', async () => {
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const post = (origin, body) => fetch(base + '/api/scan', {
      method: 'POST',
      headers: { 'content-type': 'application/json', Origin: origin },
      body: JSON.stringify(body),
    });

    // Disallowed cross-origin write: rejected, no CORS headers, never a 500.
    const evil = await post('https://evil.example', {});
    assert.equal(evil.status, 403);
    assert.equal(evil.headers.get('access-control-allow-origin'), null);
    assert.equal(evil.headers.get('access-control-allow-credentials'), null);

    // Disallowed preflight: no permissive CORS headers.
    const pre = await fetch(base + '/api/scan', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(pre.headers.get('access-control-allow-origin'), null);
    assert.equal(pre.headers.get('access-control-allow-methods'), null);

    // Same-origin browser write (the production failure): reaches validation, not the CORS error.
    const same = await post(base, {});
    assert.equal(same.headers.get('access-control-allow-origin'), base);
    assert.equal(same.status, 400);

    // Explicitly allowlisted origin is allowed and echoed.
    const allowed = await post('https://allowed.example', {});
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://allowed.example');
    assert.equal(allowed.status, 400);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
test('CORS ignores untrusted forwarded headers and mismatched origin schemes', async () => {
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const post = (origin, extraHeaders) => fetch(base + '/api/scan', {
      method: 'POST',
      headers: { 'content-type': 'application/json', Origin: origin, ...(extraHeaders || {}) },
      body: JSON.stringify({}),
    });

    // Spoofed X-Forwarded-Host must not grant same-origin status to a
    // different origin (a direct connection is not a trusted proxy).
    const spoofed = await post('https://evil.example', { 'x-forwarded-host': base.replace(/^https?:\/\//, '') });
    assert.equal(spoofed.status, 403);
    assert.equal(spoofed.headers.get('access-control-allow-origin'), null);

    // Mismatched scheme (https:// against an http server) must not be same-origin.
    const schemeMismatch = await post(base.replace(/^http:/, 'https:'));
    assert.equal(schemeMismatch.status, 403);
    assert.equal(schemeMismatch.headers.get('access-control-allow-origin'), null);

    // Same scheme, host and port remains allowed.
    const same = await post(base);
    assert.equal(same.headers.get('access-control-allow-origin'), base);
    assert.equal(same.status, 400);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
