#!/usr/bin/env node
// Finds shell scripts that enable pipefail and pipe into early-exit readers
// (grep -q, grep -m, head, sed q, awk exit), which can fail with SIGPIPE (141).
// Usage: node find-pipefail-grep.mjs <dir-or-file>...   exit 1 if findings.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SHELL_EXT = /\.(sh|bash)$/;
const PIPEFAIL = /set\s+(-[a-zA-Z]*o\s+pipefail|-o\s+pipefail|-[a-zA-Z]*e[a-zA-Z]*o\s*pipefail)|set\s+-euo\s+pipefail|set\s+-o\s+pipefail/;
const EARLY_EXIT = /\|\s*(grep\s+(-[a-zA-Z]*[qm][a-zA-Z]*|--quiet|--max-count)|head\b|sed\s+(-n\s+)?['"]?\d*q|awk\s+['"][^'"]*\bexit\b)/;

export function scanScript(text) {
  const lines = text.split(/\r?\n/);
  let pipefail = false;
  const findings = [];
  lines.forEach((line, i) => {
    const code = line.replace(/(^|\s)#.*$/, '');
    if (PIPEFAIL.test(code) || /set\s+-[a-zA-Z]*o\s+pipefail/.test(code)) pipefail = true;
    if (/set\s+\+o\s+pipefail/.test(code)) pipefail = false;
    if (pipefail && EARLY_EXIT.test(code) && !/PIPESTATUS/.test(code)) {
      findings.push({ line: i + 1, text: line.trim() });
    }
  });
  return findings;
}

function isShell(file, text) {
  return SHELL_EXT.test(file) || /^#!.*\b(bash|sh)\b/.test(text);
}

export function scanPaths(paths) {
  const out = [];
  const visit = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      for (const e of fs.readdirSync(p)) if (e !== '.git' && e !== 'node_modules') visit(path.join(p, e));
      return;
    }
    const text = fs.readFileSync(p, 'utf8');
    if (!isShell(p, text)) return;
    for (const f of scanScript(text)) out.push({ file: p, ...f });
  };
  paths.forEach(visit);
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error('usage: find-pipefail-grep.mjs <dir-or-file>...');
    process.exit(2);
  }
  const findings = scanPaths(args);
  for (const f of findings) console.log(`${f.file}:${f.line}: ${f.text}`);
  console.log(findings.length ? `${findings.length} risky pipe(s) under pipefail` : 'no risky pipes found');
  process.exit(findings.length ? 1 : 0);
}
