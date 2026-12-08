#!/usr/bin/env node
// RFC 9309 robots.txt decision.
//   decide(status, body, userAgent, path) -> { allowed, reason, rule }
// status: HTTP status of /robots.txt, or null/0 for a network error.
//   2xx -> parse rules; 4xx -> "unavailable": allow all;
//   5xx / network error -> "unreachable": disallow all.
// Matching: groups for the most specific user-agent token (else "*"),
// longest matching path wins, Allow wins ties, "*" and "$" supported.
// CLI: node robots-decision.mjs <robots.txt> <user-agent> <path> [status]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function parse(body) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of String(body).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === 'allow' || key === 'disallow')) cur.rules.push({ allow: key === 'allow', pattern: val });
    }
  }
  return groups;
}

function toRegex(pattern) {
  const anchored = pattern.endsWith('$');
  const body = (anchored ? pattern.slice(0, -1) : pattern).split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${body}${anchored ? '$' : ''}`);
}

export function decide(status, body, userAgent, urlPath) {
  const p = urlPath || '/';
  if (p === '/robots.txt') return { allowed: true, reason: 'robots.txt itself is always allowed', rule: null };
  if (!status || status >= 500) return { allowed: false, reason: 'robots.txt unreachable (5xx or network error): disallow all', rule: null };
  if (status >= 400) return { allowed: true, reason: 'robots.txt unavailable (4xx): allow all', rule: null };
  if (status >= 300) return { allowed: false, reason: 'redirect not followed: resolve it first (up to 5 hops)', rule: null };
  const token = String(userAgent).toLowerCase().split(/[/\s]/)[0];
  const groups = parse(body);
  let matched = groups.filter((g) => g.agents.some((a) => a !== '*' && token.includes(a)));
  if (!matched.length) matched = groups.filter((g) => g.agents.includes('*'));
  const rules = matched.flatMap((g) => g.rules).filter((r) => r.pattern !== '');
  let best = null;
  let decoded = p;
  try { decoded = decodeURIComponent(p); } catch { /* keep raw */ }
  for (const r of rules) {
    if (!toRegex(r.pattern).test(p) && !toRegex(r.pattern).test(decoded)) continue;
    const len = r.pattern.length;
    if (!best || len > best.pattern.length || (len === best.pattern.length && r.allow && !best.allow)) best = r;
  }
  if (!best) return { allowed: true, reason: matched.length ? 'no matching rule' : 'no matching group', rule: null };
  return { allowed: best.allow, reason: best.allow ? 'allowed by rule' : 'disallowed by rule', rule: `${best.allow ? 'Allow' : 'Disallow'}: ${best.pattern}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [file, ua, p, status] = process.argv.slice(2);
  if (!file || !ua || !p) { console.error('usage: robots-decision.mjs <robots.txt> <user-agent> <path> [status=200]'); process.exit(2); }
  const r = decide(status ? Number(status) : 200, fs.readFileSync(file, 'utf8'), ua, p);
  console.log(`${r.allowed ? 'ALLOW' : 'DISALLOW'} ${p} - ${r.reason}${r.rule ? ` (${r.rule})` : ''}`);
  process.exit(r.allowed ? 0 : 1);
}
