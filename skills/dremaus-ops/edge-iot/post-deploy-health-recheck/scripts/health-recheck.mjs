#!/usr/bin/env node
// Polls URLs after a deploy until each returns 2xx or the settle window
// expires. Reports first-healthy time per URL; exit 1 only for URLs that
// never became healthy. Usage:
//   node health-recheck.mjs [--settle 90] [--interval 5] [--timeout 5] <url...>
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(url, timeoutMs) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'manual' });
    await res.arrayBuffer().catch(() => {});
    return { ok: res.status >= 200 && res.status < 300, status: res.status };
  } catch (e) {
    return { ok: false, status: e.name === 'TimeoutError' ? 'timeout' : 'error' };
  }
}

export async function recheck(urls, { settleMs = 90000, intervalMs = 5000, timeoutMs = 5000 } = {}) {
  const start = Date.now();
  const results = new Map(urls.map((u) => [u, { url: u, healthyAfterMs: null, last: null, attempts: 0 }]));
  for (;;) {
    const pending = [...results.values()].filter((r) => r.healthyAfterMs === null);
    if (!pending.length) break;
    await Promise.all(pending.map(async (r) => {
      const p = await probe(r.url, timeoutMs);
      r.attempts += 1;
      r.last = p.status;
      if (p.ok) r.healthyAfterMs = Date.now() - start;
    }));
    if (Date.now() - start + intervalMs > settleMs) break;
    if ([...results.values()].some((r) => r.healthyAfterMs === null)) await sleep(intervalMs);
  }
  return [...results.values()];
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = Number(args[i + 1]); args.splice(i, 2); return v; };
  const settleMs = opt('--settle', 90) * 1000;
  const intervalMs = opt('--interval', 5) * 1000;
  const timeoutMs = opt('--timeout', 5) * 1000;
  if (!args.length) { console.error('usage: health-recheck.mjs [--settle s] [--interval s] [--timeout s] <url...>'); process.exit(2); }
  const res = await recheck(args, { settleMs, intervalMs, timeoutMs });
  for (const r of res) console.log(`${r.healthyAfterMs === null ? 'UNHEALTHY' : 'healthy  '} ${r.url}  ${r.healthyAfterMs === null ? `last=${r.last}` : `after ${(r.healthyAfterMs / 1000).toFixed(1)}s`}  attempts=${r.attempts}`);
  process.exit(res.some((r) => r.healthyAfterMs === null) ? 1 : 0);
}
