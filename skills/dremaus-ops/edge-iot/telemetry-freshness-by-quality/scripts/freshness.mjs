#!/usr/bin/env node
// Per-point freshness based on the newest GOOD-quality sample, not the newest
// received sample. Input JSON: array of points:
//   { "device": "unit-a", "point": "temp", "critical": true,
//     "samples": [{ "t": "2026-01-01T10:00:00Z" | epochMs, "q": "good"|"bad"|"uncertain" }] }
// or pre-aggregated: { "device", "point", "lastGood": t, "lastReceived": t }
// Usage: node freshness.mjs points.json [--max-age 300] [--now <iso|ms>]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ts = (t) => (t === null || t === undefined ? null : (typeof t === 'number' ? t : Date.parse(t)));

export function freshness(points, { maxAgeSec = 300, now = Date.now() } = {}) {
  const rows = points.map((p) => {
    let lastGood = ts(p.lastGood);
    let lastReceived = ts(p.lastReceived);
    for (const s of p.samples ?? []) {
      const t = ts(s.t);
      if (lastReceived === null || t > lastReceived) lastReceived = t;
      if (String(s.q ?? 'good').toLowerCase() === 'good' && (lastGood === null || t > lastGood)) lastGood = t;
    }
    const ageSec = lastGood === null ? Infinity : (now - lastGood) / 1000;
    return { device: p.device ?? 'device', point: p.point, critical: Boolean(p.critical), ageSec, receivingButBad: lastReceived !== null && (now - lastReceived) / 1000 <= maxAgeSec && ageSec > maxAgeSec, stale: ageSec > maxAgeSec };
  });
  const devices = {};
  for (const r of rows) {
    const d = (devices[r.device] ??= { total: 0, stale: 0, criticalTotal: 0, criticalStale: 0 });
    d.total += 1; if (r.stale) d.stale += 1;
    if (r.critical) { d.criticalTotal += 1; if (r.stale) d.criticalStale += 1; }
  }
  for (const d of Object.values(devices)) {
    d.staleShare = d.total ? d.stale / d.total : 0;
    d.criticalStaleShare = d.criticalTotal ? d.criticalStale / d.criticalTotal : 0;
  }
  return { rows, devices };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const get = (n, d) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : d; };
  if (!a[0] || a[0].startsWith('--')) { console.error('usage: freshness.mjs points.json [--max-age s] [--now t]'); process.exit(2); }
  const nowArg = get('--now');
  const res = freshness(JSON.parse(fs.readFileSync(a[0], 'utf8')), { maxAgeSec: Number(get('--max-age', 300)), now: nowArg ? (/^\d+$/.test(nowArg) ? Number(nowArg) : Date.parse(nowArg)) : Date.now() });
  for (const r of res.rows.filter((x) => x.stale)) console.log(`STALE ${r.device}/${r.point} age=${Number.isFinite(r.ageSec) ? Math.round(r.ageSec) + 's' : 'never-good'}${r.receivingButBad ? ' (receiving, but quality not good)' : ''}${r.critical ? ' [critical]' : ''}`);
  for (const [dev, d] of Object.entries(res.devices)) console.log(`${dev}: ${d.stale}/${d.total} stale (${(d.staleShare * 100).toFixed(0)}%), critical stale ${d.criticalStale}/${d.criticalTotal}`);
}
