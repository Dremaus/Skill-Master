#!/usr/bin/env node
// Lists bullet lines in a Markdown section that lack a confidence tag:
// [W ...] verified (source given), [Ś ...] inferred, [N] unknown/unverified.
// Usage: node check-confidence-tags.mjs report.md [--section Facts]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const TAG = /\[(?:W|Ś|S|N)(?:[\s:,.][^\]]*)?\]/u;

export function untagged(markdown, section) {
  const lines = markdown.split(/\r?\n/);
  let inSection = !section;
  let level = 0;
  const out = [];
  lines.forEach((line, i) => {
    const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (h) {
      if (section) {
        if (h[2].toLowerCase().includes(section.toLowerCase())) { inSection = true; level = h[1].length; return; }
        if (inSection && h[1].length <= level) inSection = false;
      }
      return;
    }
    if (inSection && /^\s*([-*+]|\d+[.)])\s+\S/.test(line) && !TAG.test(line)) out.push({ line: i + 1, text: line.trim() });
  });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  if (!a[0]) { console.error('usage: check-confidence-tags.mjs report.md [--section name]'); process.exit(2); }
  const si = a.indexOf('--section');
  const res = untagged(fs.readFileSync(a[0], 'utf8'), si >= 0 ? a[si + 1] : undefined);
  for (const r of res) console.log(`${a[0]}:${r.line}: untagged: ${r.text}`);
  console.log(res.length ? `${res.length} untagged fact line(s)` : 'all fact lines carry a confidence tag');
  process.exit(res.length ? 1 : 0);
}
