#!/usr/bin/env node
// Reports CRLF line endings in files that Linux tools read literally
// (shell, env, Dockerfile, conf, yml, list files). --fix converts to LF.
// Usage: node check-eol.mjs [--fix] <dir-or-file>...
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TARGET = /(\.(sh|bash|env|conf|cfg|ya?ml|list|service|timer|ini)$|(^|[\\/])(Dockerfile|Caddyfile|\.env(\.[\w-]+)?|crontab)$)/i;

export function isTarget(file) {
  return TARGET.test(file);
}

export function crlfLines(text) {
  const out = [];
  text.split('\n').forEach((l, i) => { if (l.endsWith('\r')) out.push(i + 1); });
  return out;
}

export function checkPaths(paths, { fix = false } = {}) {
  const results = [];
  const visit = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      for (const e of fs.readdirSync(p)) if (e !== '.git' && e !== 'node_modules') visit(path.join(p, e));
      return;
    }
    if (!isTarget(p)) return;
    const text = fs.readFileSync(p, 'utf8');
    const lines = crlfLines(text);
    if (!lines.length) return;
    if (fix) fs.writeFileSync(p, text.replace(/\r\n/g, '\n'));
    results.push({ file: p, lines: lines.length, fixed: fix });
  };
  paths.forEach(visit);
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const fix = args.includes('--fix');
  const paths = args.filter((a) => a !== '--fix');
  if (!paths.length) { console.error('usage: check-eol.mjs [--fix] <dir-or-file>...'); process.exit(2); }
  const res = checkPaths(paths, { fix });
  for (const r of res) console.log(`${r.file}: ${r.lines} CRLF line(s)${r.fixed ? ' -> fixed' : ''}`);
  console.log(res.length ? `${res.length} file(s) with CRLF` : 'no CRLF in target files');
  process.exit(res.length && !fix ? 1 : 0);
}
