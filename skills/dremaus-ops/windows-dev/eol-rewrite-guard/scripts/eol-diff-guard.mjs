#!/usr/bin/env node
// Compares changed files with a base revision and flags:
//   EOL-ONLY     content equals the base after newline normalisation
//   EOL-STYLE    the dominant line ending changed (LF <-> CRLF) along with edits
// Usage: node eol-diff-guard.mjs <base-rev> [--repo <dir>]   exit 1 if anything flagged
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function eolStyle(buf) {
  const s = buf.toString('latin1');
  const crlf = (s.match(/\r\n/g) || []).length;
  const lf = (s.match(/\n/g) || []).length - crlf;
  if (!crlf && !lf) return 'none';
  if (crlf && lf) return 'mixed';
  return crlf ? 'crlf' : 'lf';
}

const normalize = (buf) => buf.toString('latin1').replace(/\r\n/g, '\n');

export function compare(baseBuf, workBuf) {
  if (baseBuf.equals(workBuf)) return null;
  if (normalize(baseBuf) === normalize(workBuf)) return { kind: 'EOL-ONLY', from: eolStyle(baseBuf), to: eolStyle(workBuf) };
  const [from, to] = [eolStyle(baseBuf), eolStyle(workBuf)];
  if (from !== 'none' && to !== 'none' && from !== to) return { kind: 'EOL-STYLE', from, to };
  return null;
}

export function guard(base, repo = process.cwd()) {
  const git = (args, enc = 'utf8') => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: repo, encoding: enc, maxBuffer: 1 << 28 });
  const files = git(['diff', '--name-only', '--diff-filter=M', base]).split('\n').filter(Boolean);
  const out = [];
  for (const f of files) {
    const abs = path.join(repo, f);
    if (!fs.existsSync(abs)) continue;
    const baseBuf = git(['show', `${base}:${f}`], 'buffer');
    if (baseBuf.includes(0)) continue; // binary
    const r = compare(baseBuf, fs.readFileSync(abs));
    if (r) out.push({ file: f, ...r });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  if (!a[0]) { console.error('usage: eol-diff-guard.mjs <base-rev> [--repo dir]'); process.exit(2); }
  const ri = a.indexOf('--repo');
  const res = guard(a[0], ri >= 0 ? a[ri + 1] : process.cwd());
  for (const r of res) console.log(`${r.kind.padEnd(9)} ${r.file} (${r.from} -> ${r.to})`);
  console.log(res.length ? `${res.length} file(s) with line-ending rewrites - restore them or commit separately` : 'no EOL-only rewrites');
  process.exit(res.length ? 1 : 0);
}
