#!/usr/bin/env node
// .env helper for Compose files on servers.
//   lint <file>            report duplicates, CRLF, missing final newline, malformed lines
//   set <file> <KEY>       set KEY to the value of the ENV_VALUE environment variable
//                          (atomic write, keeps other lines, never prints the value)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function lintEnv(text) {
  const problems = [];
  if (text.includes('\r')) problems.push({ line: 0, problem: 'CRLF line endings' });
  if (text.length && !text.endsWith('\n')) problems.push({ line: 0, problem: 'missing final newline' });
  const seen = new Map();
  text.replace(/\r/g, '').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const m = /^(?:export\s+)?([^=\s]+)\s*=/.exec(line);
    if (!m || !KEY.test(m[1])) {
      problems.push({ line: i + 1, problem: 'not a KEY=VALUE line' });
      return;
    }
    if (/^[^=]+=.*[A-Z][A-Z0-9]*_[A-Z0-9_]+=/.test(line) && !/["']/.test(line)) {
      problems.push({ line: i + 1, problem: 'looks like two assignments on one line' });
    }
    if (seen.has(m[1])) problems.push({ line: i + 1, problem: `duplicate key ${m[1]} (first on line ${seen.get(m[1])})` });
    else seen.set(m[1], i + 1);
  });
  return problems;
}

export function upsert(text, key, value) {
  if (!KEY.test(key)) throw new Error(`invalid key: ${key}`);
  if (/[\r\n]/.test(value)) throw new Error('value must be a single line');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.length ? text.replace(/\r?\n$/, '').split(/\r?\n/) : [];
  const re = new RegExp(`^(?:export\\s+)?${key}\\s*=`);
  let found = false;
  const out = [];
  for (const line of lines) {
    if (re.test(line.trim())) {
      if (!found) out.push(`${key}=${value}`);
      found = true;
    } else {
      out.push(line);
    }
  }
  if (!found) out.push(`${key}=${value}`);
  return out.join(eol) + eol;
}

function writeAtomic(file, content) {
  const tmp = `${file}.tmp-${process.pid}`;
  const mode = fs.existsSync(file) ? fs.statSync(file).mode : 0o600;
  fs.writeFileSync(tmp, content, { mode });
  fs.renameSync(tmp, file);
}

function main(argv) {
  const [cmd, file, key] = argv;
  if (cmd === 'lint' && file) {
    const problems = lintEnv(fs.readFileSync(file, 'utf8'));
    for (const p of problems) console.log(`${file}:${p.line}: ${p.problem}`);
    console.log(problems.length ? `${problems.length} problem(s)` : 'env lint: OK');
    return problems.length ? 1 : 0;
  }
  if (cmd === 'set' && file && key) {
    const value = process.env.ENV_VALUE;
    if (value === undefined) {
      console.error('ENV_VALUE is not set; export it first (read -rs ENV_VALUE; export ENV_VALUE)');
      return 2;
    }
    const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    writeAtomic(file, upsert(before, key, value));
    console.log(`${key} set in ${file} (value not shown)`);
    return 0;
  }
  console.error('usage: env-upsert.mjs lint <file> | set <file> <KEY>  (value from ENV_VALUE)');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main(process.argv.slice(2)));
}
