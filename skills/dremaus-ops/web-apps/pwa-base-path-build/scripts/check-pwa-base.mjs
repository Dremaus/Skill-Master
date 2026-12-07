#!/usr/bin/env node
// Checks that a built PWA served under a sub-path uses that base everywhere:
//  - manifest start_url, scope and icon src resolve under the base
//  - root-absolute src/href in index.html start with the base
//  - service worker registration path and scope resolve under the base
// Usage: node check-pwa-base.mjs <dist> --base /app/
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ORIGIN = 'https://pwa.invalid';

function under(url, base, from) {
  if (/^[a-z]+:\/\//i.test(url) && !url.startsWith(ORIGIN)) return true; // external
  const u = new URL(url, ORIGIN + from);
  return u.pathname === base.replace(/\/$/, '') || u.pathname.startsWith(base);
}

export function checkDist(dist, base) {
  if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('base must start and end with "/"');
  const problems = [];
  const indexPath = path.join(dist, 'index.html');
  if (!fs.existsSync(indexPath)) return [`missing ${indexPath}`];
  const html = fs.readFileSync(indexPath, 'utf8');
  for (const m of html.matchAll(/\s(?:src|href)=["']([^"'#]+)["']/g)) {
    const v = m[1];
    if (v.startsWith('/') && !v.startsWith('//') && !v.startsWith(base)) problems.push(`index.html: root-absolute URL outside base: ${v}`);
  }
  const manRef = /<link[^>]+rel=["']manifest["'][^>]*href=["']([^"']+)["']|<link[^>]+href=["']([^"']+)["'][^>]*rel=["']manifest["']/i.exec(html);
  const manHref = manRef ? (manRef[1] ?? manRef[2]) : null;
  if (!manHref) problems.push('index.html: no <link rel="manifest">');
  else {
    const manUrl = new URL(manHref, ORIGIN + base);
    const manFile = path.join(dist, manUrl.pathname.slice(base.length));
    if (!fs.existsSync(manFile)) problems.push(`manifest not found in dist: ${manUrl.pathname}`);
    else {
      const man = JSON.parse(fs.readFileSync(manFile, 'utf8'));
      const from = manUrl.pathname;
      if (!man.start_url) problems.push('manifest: start_url missing');
      else if (!under(man.start_url, base, from)) problems.push(`manifest: start_url outside base: ${man.start_url}`);
      if (man.scope && !under(man.scope, base, from)) problems.push(`manifest: scope outside base: ${man.scope}`);
      for (const icon of man.icons ?? []) if (!under(icon.src, base, from)) problems.push(`manifest: icon outside base: ${icon.src}`);
    }
  }
  const jsFiles = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(m?js|html)$/.test(e.name)) jsFiles.push(p); } };
  walk(dist);
  let registrations = 0;
  for (const f of jsFiles) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/serviceWorker\.register\(\s*["'`]([^"'`]+)["'`](?:\s*,\s*\{[^}]*scope\s*:\s*["'`]([^"'`]+)["'`])?/g)) {
      registrations += 1;
      if (!under(m[1], base, base)) problems.push(`${path.relative(dist, f)}: service worker registered outside base: ${m[1]}`);
      if (m[2] && !under(m[2], base, base)) problems.push(`${path.relative(dist, f)}: service worker scope outside base: ${m[2]}`);
    }
  }
  if (!registrations) problems.push('no serviceWorker.register(...) call found (generated SW registration may use a variable; check manually)');
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const bi = a.indexOf('--base');
  if (!a[0] || bi < 0) { console.error('usage: check-pwa-base.mjs <dist> --base /app/'); process.exit(2); }
  const p = checkDist(a[0], a[bi + 1]);
  for (const x of p) console.log(x);
  console.log(p.length ? `${p.length} problem(s)` : `PWA base ${a[bi + 1]} OK`);
  process.exit(p.length ? 1 : 0);
}
