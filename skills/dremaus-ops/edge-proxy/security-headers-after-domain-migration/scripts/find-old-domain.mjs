#!/usr/bin/env node
// After a domain migration: list files that still reference the old domain,
// and the origins used by the bundle that are missing from a CSP connect-src.
// Usage: node find-old-domain.mjs <dir> --old old.example [--csp "<header>"]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TEXT = /\.(html?|js|mjs|css|json|map|txt|xml|webmanifest)$/i;

export function findReferences(dir, oldDomain) {
  const esc = oldDomain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:[a-z0-9-]+\\.)*${esc}`, 'gi');
  const hits = [];
  const visit = (p) => {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const f = path.join(p, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') visit(f); continue; }
      if (!TEXT.test(e.name)) continue;
      const m = fs.readFileSync(f, 'utf8').match(re);
      if (m) hits.push({ file: f, hosts: [...new Set(m.map((h) => h.toLowerCase()))] });
    }
  };
  visit(dir);
  return hits;
}

export function connectSrc(csp) {
  const part = String(csp).split(';').map((s) => s.trim()).find((s) => /^connect-src\s/i.test(s));
  return part ? part.split(/\s+/).slice(1) : null;
}

export function originsInBundle(dir) {
  const origins = new Set();
  const visit = (p) => {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const f = path.join(p, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') visit(f); continue; }
      if (!/\.(js|mjs)$/i.test(e.name)) continue;
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/["'`](https?:\/\/[a-z0-9.-]+(?::\d+)?)(?:\/[^"'`]*)?["'`]/gi)) origins.add(m[1].toLowerCase());
    }
  };
  visit(dir);
  return [...origins].sort();
}

export function missingFromCsp(origins, csp) {
  const allowed = connectSrc(csp);
  if (!allowed) return origins;
  if (allowed.includes('*')) return [];
  return origins.filter((o) => !allowed.some((a) => {
    if (a === o) return true;
    const w = /^https?:\/\/\*\.(.+)$/.exec(a);
    return w ? o.endsWith(`.${w[1]}`) && o.startsWith(a.split('*')[0]) : false;
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const dir = args[0];
  const old = args[args.indexOf('--old') + 1];
  const cspIdx = args.indexOf('--csp');
  if (!dir || args.indexOf('--old') < 0 || !old) { console.error('usage: find-old-domain.mjs <dir> --old old.example [--csp "<header>"]'); process.exit(2); }
  const refs = findReferences(dir, old);
  for (const r of refs) console.log(`OLD ${r.file}: ${r.hosts.join(', ')}`);
  let missing = [];
  if (cspIdx >= 0) {
    missing = missingFromCsp(originsInBundle(dir), args[cspIdx + 1]);
    for (const m of missing) console.log(`CSP connect-src lacks ${m}`);
  }
  console.log(`${refs.length} file(s) reference ${old}; ${missing.length} origin(s) missing from CSP`);
  process.exit(refs.length || missing.length ? 1 : 0);
}
