#!/usr/bin/env node
// Scans files after conflict resolution for: conflict markers, unbalanced
// braces (css/js/ts/json) and duplicate top-level function/class declarations.
// Usage: node conflict-scan.mjs <file>...   exit 1 if findings.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BRACE_EXT = /\.(css|scss|less|js|mjs|cjs|ts|tsx|jsx|json)$/i;

export function stripStringsAndComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length))
    .replace(/`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) => m.replace(/[^\n]/g, ' '));
}

export function scanText(text, file = 'file') {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((l, i) => {
    if (/^(<{7}|={7}|>{7})( |$)/.test(l)) findings.push({ line: i + 1, problem: 'conflict marker' });
  });
  if (BRACE_EXT.test(file)) {
    const clean = stripStringsAndComments(text);
    let depth = 0;
    let minDepth = 0;
    for (const ch of clean) {
      if (ch === '{') depth += 1;
      else if (ch === '}') { depth -= 1; minDepth = Math.min(minDepth, depth); }
    }
    if (depth !== 0 || minDepth < 0) findings.push({ line: 0, problem: `unbalanced braces (net ${depth})` });
  }
  if (/\.(js|mjs|cjs|ts|tsx|jsx)$/i.test(file)) {
    const seen = new Map();
    lines.forEach((l, i) => {
      const m = /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?|class)\s+([A-Za-z_$][\w$]*)/.exec(l);
      if (!m) return;
      if (seen.has(m[1])) findings.push({ line: i + 1, problem: `duplicate declaration ${m[1]} (first on line ${seen.get(m[1])})` });
      else seen.set(m[1], i + 1);
    });
  }
  return findings;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('usage: conflict-scan.mjs <file>...'); process.exit(2); }
  let n = 0;
  for (const f of files) {
    for (const x of scanText(fs.readFileSync(f, 'utf8'), f)) { console.log(`${f}:${x.line}: ${x.problem}`); n += 1; }
  }
  console.log(n ? `${n} finding(s)` : 'no conflict leftovers found');
  process.exit(n ? 1 : 0);
}
