#!/usr/bin/env node
// Labels battery history samples with charge stages and sums stage durations.
// CSV columns: time,voltage,current (header required; time = ISO or epoch ms;
// current > 0 = charging). Usage:
//   node charge-stages.mjs history.csv --absorption 28.4 --float 27.6 [--tol 0.2] [--low-current 2] [--max-bulk-h 8]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function parseCsv(text) {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const head = lines.shift().split(/[,;]/).map((h) => h.trim().toLowerCase());
  const idx = (names) => head.findIndex((h) => names.some((n) => h.startsWith(n)));
  const [ti, vi, ci] = [idx(['time', 'ts', 'timestamp']), idx(['volt', 'v']), idx(['curr', 'amp', 'i'])];
  if (ti < 0 || vi < 0 || ci < 0) throw new Error('CSV needs time, voltage and current columns');
  return lines.map((l) => {
    const c = l.split(/[,;]/);
    const t = /^\d+$/.test(c[ti].trim()) ? Number(c[ti]) : Date.parse(c[ti]);
    return { t, v: Number(c[vi]), i: Number(c[ci]) };
  }).filter((s) => Number.isFinite(s.t) && Number.isFinite(s.v) && Number.isFinite(s.i)).sort((a, b) => a.t - b.t);
}

export function classify(s, { absorption, float, tol = 0.2, lowCurrent = 2 }) {
  if (s.i < 0) return 'discharge';
  if (s.v >= absorption - tol) return 'absorption';
  if (Math.abs(s.v - float) <= tol && s.i <= lowCurrent) return 'float';
  if (s.i > 0) return 'bulk';
  return 'rest';
}

export function analyse(samples, opts) {
  const segments = [];
  samples.forEach((s, k) => {
    const stage = classify(s, opts);
    const next = samples[k + 1];
    const dur = next ? next.t - s.t : 0;
    const last = segments[segments.length - 1];
    if (last && last.stage === stage) { last.end = next ? next.t : s.t; last.ms += dur; }
    else segments.push({ stage, start: s.t, end: next ? next.t : s.t, ms: dur });
  });
  const totals = {};
  for (const seg of segments) totals[seg.stage] = (totals[seg.stage] ?? 0) + seg.ms;
  const maxBulkMs = (opts.maxBulkH ?? 8) * 3600e3;
  const warnings = segments.filter((s) => s.stage === 'bulk' && s.ms > maxBulkMs).map((s) => `bulk lasted ${(s.ms / 3600e3).toFixed(1)} h from ${new Date(s.start).toISOString()} (absorption never reached?)`);
  return { segments, totals, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const num = (n, d) => { const i = a.indexOf(n); return i >= 0 ? Number(a[i + 1]) : d; };
  const opts = { absorption: num('--absorption'), float: num('--float'), tol: num('--tol', 0.2), lowCurrent: num('--low-current', 2), maxBulkH: num('--max-bulk-h', 8) };
  if (!a[0] || !Number.isFinite(opts.absorption) || !Number.isFinite(opts.float)) { console.error('usage: charge-stages.mjs history.csv --absorption V --float V [--tol V] [--low-current A] [--max-bulk-h h]'); process.exit(2); }
  const res = analyse(parseCsv(fs.readFileSync(a[0], 'utf8')), opts);
  for (const s of res.segments) console.log(`${new Date(s.start).toISOString()}  ${s.stage.padEnd(10)} ${(s.ms / 60000).toFixed(0)} min`);
  console.log('totals (h): ' + Object.entries(res.totals).map(([k, v]) => `${k}=${(v / 3600e3).toFixed(2)}`).join(' '));
  for (const w of res.warnings) console.log(`WARNING: ${w}`);
}
