#!/usr/bin/env node
// Converts a local-time window in an IANA time zone to a UTC range (DST-aware)
// and forward-fills state samples on a fixed grid.
// CLI: node time-window.mjs 2026-03-29T09:00 2026-03-29T14:30 Europe/Warsaw
// Module: localToUtc(local, tz) -> epoch ms; forwardFill(samples, startMs, endMs, stepMs)
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function offsetMs(ts, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(ts)).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second);
  return asUtc - Math.floor(ts / 1000) * 1000;
}

export function localToUtc(local, timeZone) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(local.trim());
  if (!m) throw new Error(`expected YYYY-MM-DDTHH:MM[:SS], got ${local}`);
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0));
  let ts = wall - offsetMs(wall, timeZone);
  ts = wall - offsetMs(ts, timeZone);
  // Non-existent local time (spring-forward gap): result maps forward; report it.
  return ts;
}

export function forwardFill(samples, startMs, endMs, stepMs) {
  const sorted = [...samples].map((s) => ({ t: typeof s.t === 'number' ? s.t : Date.parse(s.t), value: s.value })).sort((a, b) => a.t - b.t);
  const out = [];
  let k = 0;
  let last = null;
  let lastT = null;
  for (let t = startMs; t <= endMs; t += stepMs) {
    while (k < sorted.length && sorted[k].t <= t) { last = sorted[k].value; lastT = sorted[k].t; k += 1; }
    out.push({ t, value: last, filledFromMs: lastT === null ? null : t - lastT });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [start, end, tz] = process.argv.slice(2);
  if (!start || !end || !tz) { console.error('usage: time-window.mjs <local-start> <local-end> <IANA-zone>'); process.exit(2); }
  const s = localToUtc(start, tz);
  const e = localToUtc(end, tz);
  if (e <= s) { console.error('end must be after start'); process.exit(1); }
  console.log(`${new Date(s).toISOString()} .. ${new Date(e).toISOString()}  (${((e - s) / 3600e3).toFixed(2)} h)`);
}
