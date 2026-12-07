#!/usr/bin/env node
// Probes sensitive paths and classifies each response, comparing 200 bodies
// with the SPA shell so an index.html fallback is not mistaken for a leak.
//   blocked      401/403/404/410
//   redirect     3xx (Location shown)
//   spa-fallback 200 with the same body as the shell page
//   error        5xx or network error
//   CONTENT      anything else: review manually
// Usage: node perimeter-check.mjs <base-url> <path>...   exit 1 if any CONTENT
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const norm = (s) => s.replace(/\s+/g, ' ').replace(/nonce="[^"]*"/g, '').trim();

async function get(url, timeoutMs) {
  try {
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(timeoutMs), headers: { 'user-agent': 'perimeter-check' } });
    return { status: res.status, location: res.headers.get('location'), type: res.headers.get('content-type') ?? '', body: await res.text() };
  } catch (e) {
    return { status: 0, error: e.name, body: '' };
  }
}

export function classify(resp, shellBody) {
  const s = resp.status;
  if (!s || s >= 500) return 'error';
  if ([401, 403, 404, 410].includes(s)) return 'blocked';
  if (s >= 300 && s < 400) return 'redirect';
  if (s === 200 && shellBody !== null && norm(resp.body) === norm(shellBody)) return 'spa-fallback';
  return 'CONTENT';
}

export async function check(base, paths, { timeoutMs = 10000 } = {}) {
  const root = base.replace(/\/+$/, '');
  const shell = await get(`${root}/`, timeoutMs);
  const shellBody = shell.status === 200 ? shell.body : null;
  const out = [];
  for (const p of paths) {
    const r = await get(root + (p.startsWith('/') ? p : `/${p}`), timeoutMs);
    out.push({ path: p, status: r.status, class: classify(r, shellBody), location: r.location ?? null, bytes: r.body.length, type: r.type ?? '' });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [base, ...paths] = process.argv.slice(2);
  if (!base || !paths.length) { console.error('usage: perimeter-check.mjs <base-url> <path>...'); process.exit(2); }
  const res = await check(base, paths);
  for (const r of res) console.log(`${r.class.padEnd(12)} ${String(r.status).padEnd(4)} ${r.path}${r.location ? ` -> ${r.location}` : ''}${r.class === 'CONTENT' ? `  (${r.bytes} bytes, ${r.type})` : ''}`);
  process.exit(res.some((r) => r.class === 'CONTENT') ? 1 : 0);
}
