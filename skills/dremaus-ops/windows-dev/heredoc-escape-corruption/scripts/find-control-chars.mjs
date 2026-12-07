#!/usr/bin/env node
// Reports control characters that usually mean an escape sequence was
// interpreted by a shell/heredoc/tool instead of written literally:
// NUL, BS (\b), VT, FF (\f), ESC, other C0 controls, and stray CR in LF files.
// Usage: node find-control-chars.mjs <file|dir>...   exit 1 if found
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const NAMES = { 0: 'NUL', 7: 'BEL', 8: 'BS', 11: 'VT', 12: 'FF', 27: 'ESC', 13: 'CR' };

export function findControls(text) {
  const crlf = (text.match(/\r\n/g) || []).length;
  const lfOnly = (text.match(/(^|[^\r])\n/g) || []).length;
  const lfFile = lfOnly >= crlf;
  const out = [];
  let line = 1;
  let col = 1;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    if (c === 10) { line += 1; col = 1; continue; }
    const bad = (c < 32 && c !== 9 && c !== 13) || c === 127 || (c === 13 && (lfFile || text.charCodeAt(i + 1) !== 10));
    if (bad) out.push({ line, col, code: c, name: NAMES[c] ?? `0x${c.toString(16).padStart(2, '0')}` });
    col += 1;
  }
  return out;
}

export function scanPaths(paths) {
  const results = [];
  const walk = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) if (!['.git', 'node_modules'].includes(e)) walk(path.join(p, e)); return; }
    const buf = fs.readFileSync(p);
    if (buf.subarray(0, 8000).filter((b) => b === 0).length > 8 && !/\.(md|txt|sh|py|m?js|ts|json|ya?ml|ps1|css|html)$/i.test(p)) return; // binary
    for (const f of findControls(buf.toString('utf8'))) results.push({ file: p, ...f });
  };
  paths.forEach(walk);
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (!args.length) { console.error('usage: find-control-chars.mjs <file|dir>...'); process.exit(2); }
  const res = scanPaths(args);
  for (const r of res.slice(0, 500)) console.log(`${r.file}:${r.line}:${r.col}: ${r.name}`);
  console.log(res.length ? `${res.length} control character(s) found` : 'no control characters');
  process.exit(res.length ? 1 : 0);
}
