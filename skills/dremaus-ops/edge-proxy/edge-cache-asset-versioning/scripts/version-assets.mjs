#!/usr/bin/env node
// Adds ?v=<hash> to local CSS/JS/image references in HTML files, where the
// hash is sha256 of the asset with line endings normalised to LF (so Windows
// and Linux builds agree). --check exits 1 if any reference is missing or stale.
// Usage: node version-assets.mjs <site-dir> [--check]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ASSET = /\.(css|js|mjs|png|jpe?g|webp|svg|ico|woff2?)$/i;
const TEXT = /\.(css|js|mjs|svg)$/i;
const REF = /(\s(?:href|src)=["'])([^"'#]+?)(\?v=[0-9a-f]+)?(["'])/g;

export function assetHash(buf, file) {
  const data = TEXT.test(file) ? Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8') : buf;
  return crypto.createHash('sha256').update(data).digest('hex').slice(0, 10);
}

export function rewriteHtml(html, htmlFile, root) {
  let changed = 0;
  let stale = 0;
  const out = html.replace(REF, (all, pre, url, ver, post) => {
    if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || !ASSET.test(url)) return all;
    const local = url.startsWith('/') ? path.join(root, url) : path.join(path.dirname(htmlFile), url);
    if (!fs.existsSync(local)) return all;
    const want = `?v=${assetHash(fs.readFileSync(local), local)}`;
    if (ver !== want) {
      stale += 1;
      changed += 1;
    }
    return `${pre}${url}${want}${post}`;
  });
  return { html: out, changed, stale };
}

function htmlFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (/\.html?$/i.test(e.name)) out.push(p);
  }
  return out;
}

export function run(root, { check = false } = {}) {
  let total = 0;
  const report = [];
  for (const file of htmlFiles(root)) {
    const src = fs.readFileSync(file, 'utf8');
    const res = rewriteHtml(src, file, root);
    if (res.changed) {
      total += res.changed;
      report.push({ file, changed: res.changed });
      if (!check) fs.writeFileSync(file, res.html);
    }
  }
  return { total, report };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const root = args.find((a) => !a.startsWith('--'));
  if (!root) { console.error('usage: version-assets.mjs <site-dir> [--check]'); process.exit(2); }
  const { total, report } = run(root, { check });
  for (const r of report) console.log(`${r.file}: ${r.changed} reference(s) ${check ? 'stale' : 'updated'}`);
  console.log(check ? (total ? `${total} stale reference(s)` : 'all asset references current') : `${total} reference(s) updated`);
  process.exit(check && total ? 1 : 0);
}
