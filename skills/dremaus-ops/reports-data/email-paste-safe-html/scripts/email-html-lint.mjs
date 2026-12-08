#!/usr/bin/env node
// Flags HTML constructs that break when a report is pasted into an e-mail
// client (Gmail/Outlook strip or ignore them). Usage: node email-html-lint.mjs email.html
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const RULES = [
  { id: 'style-tag', re: /<style\b/i, why: '<style> blocks are stripped by many clients; inline styles instead' },
  { id: 'script', re: /<script\b/i, why: 'scripts never run in e-mail' },
  { id: 'link-tag', re: /<link\b[^>]*rel=["']?stylesheet/i, why: 'external stylesheets are not loaded' },
  { id: 'flex-grid', re: /display\s*:\s*(inline-)?(flex|grid)/i, why: 'flex/grid unsupported in Outlook; use tables' },
  { id: 'position', re: /position\s*:\s*(absolute|fixed|sticky|relative)/i, why: 'positioning is ignored or stripped' },
  { id: 'css-var', re: /var\(--|--[\w-]+\s*:/, why: 'CSS custom properties are unsupported' },
  { id: 'svg', re: /<svg\b/i, why: 'inline SVG is stripped; use a PNG' },
  { id: 'web-font', re: /@font-face|fonts\.googleapis|@import/i, why: 'web fonts and @import are not loaded' },
  { id: 'class-attr', re: /\sclass=["'][^"']+["']/i, why: 'classes have no effect once <style> is stripped' },
  { id: 'background-image', re: /background(-image)?\s*:[^;"']*url\(/i, why: 'background images are unreliable (Outlook)' },
  { id: 'canvas-video', re: /<(canvas|video|iframe|form|input)\b/i, why: 'interactive or embedded elements are removed' }
];

export function lintHtml(html) {
  const out = [];
  html.split(/\r?\n/).forEach((line, i) => {
    for (const r of RULES) if (r.re.test(line)) out.push({ line: i + 1, id: r.id, why: r.why });
  });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const file = process.argv[2];
  if (!file) { console.error('usage: email-html-lint.mjs email.html'); process.exit(2); }
  const f = lintHtml(fs.readFileSync(file, 'utf8'));
  for (const x of f) console.log(`${file}:${x.line}: [${x.id}] ${x.why}`);
  console.log(f.length ? `${f.length} e-mail-unsafe construct(s)` : 'email-safe: no issues found');
  process.exit(f.length ? 1 : 0);
}
