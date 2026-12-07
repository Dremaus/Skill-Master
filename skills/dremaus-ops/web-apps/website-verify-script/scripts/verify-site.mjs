#!/usr/bin/env node
// Verifies URL expectations against a base URL. checks.json:
//   [{ "path": "/", "status": 200, "contains": "<title>", "notContains": "Error",
//      "header": { "content-security-policy": "default-src" } },
//    { "path": "/old", "status": 301, "location": "/new" }]
// Redirects are NOT followed (so they can be asserted). Connection errors are
// retried up to 3 times. Usage: node verify-site.mjs <base-url> checks.json
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, { retries = 3, timeoutMs = 10000, delayMs = 500 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      lastErr = e;
      if (attempt < retries) await sleep(delayMs * (attempt + 1));
    }
  }
  throw lastErr;
}

export async function verify(base, checks, opts = {}) {
  const root = base.replace(/\/+$/, '');
  const results = [];
  for (const c of checks) {
    const fails = [];
    try {
      const res = await fetchWithRetry(root + c.path, opts);
      const body = await res.text();
      if (c.status !== undefined && res.status !== c.status) fails.push(`status ${res.status} != ${c.status}`);
      if (c.location !== undefined) {
        const loc = res.headers.get('location') ?? '';
        const abs = loc ? new URL(loc, root + c.path).href : '';
        if (loc !== c.location && abs !== new URL(c.location, root + '/').href) fails.push(`location "${loc}" != "${c.location}"`);
      }
      for (const s of [].concat(c.contains ?? [])) if (!body.includes(s)) fails.push(`body lacks "${s}"`);
      for (const s of [].concat(c.notContains ?? [])) if (body.includes(s)) fails.push(`body contains "${s}"`);
      for (const [h, v] of Object.entries(c.header ?? {})) {
        const got = res.headers.get(h);
        if (got === null) fails.push(`header ${h} missing`);
        else if (v && !got.includes(v)) fails.push(`header ${h} lacks "${v}"`);
      }
    } catch (e) {
      fails.push(`request failed: ${e.cause?.code ?? e.name}`);
    }
    results.push({ path: c.path, ok: fails.length === 0, fails });
  }
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [base, file] = process.argv.slice(2);
  if (!base || !file) { console.error('usage: verify-site.mjs <base-url> checks.json'); process.exit(2); }
  const res = await verify(base, JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const r of res) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.path}${r.ok ? '' : ': ' + r.fails.join('; ')}`);
  const failed = res.filter((r) => !r.ok).length;
  console.log(`${res.length - failed}/${res.length} checks passed`);
  process.exit(failed ? 1 : 0);
}
