#!/usr/bin/env node
// Windows PowerShell 5.1 reads BOM-less scripts in the ANSI code page, so
// non-ASCII text (Polish letters, em dashes, emoji) gets garbled. This lists
// .ps1/.psm1/.psd1 files with non-ASCII bytes but no BOM; --fix prepends a
// UTF-8 BOM (only for files that are valid UTF-8).
// Usage: node ps1-bom-check.mjs <dir|file>... [--fix]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BOM = Buffer.from([0xef, 0xbb, 0xbf]);

export function inspect(buf) {
  if (buf.subarray(0, 3).equals(BOM)) return { status: 'utf8-bom' };
  if ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff)) return { status: 'utf16-bom' };
  if (!buf.some((b) => b > 0x7f)) return { status: 'ascii' };
  const valid = (() => { try { new TextDecoder('utf-8', { fatal: true }).decode(buf); return true; } catch { return false; } })();
  return { status: valid ? 'utf8-no-bom' : 'non-utf8' };
}

export function check(paths, { fix = false } = {}) {
  const files = [];
  const walk = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) if (!['.git', 'node_modules'].includes(e)) walk(path.join(p, e)); }
    else if (/\.ps(m|d)?1$/i.test(p)) files.push(p);
  };
  paths.forEach(walk);
  const problems = [];
  for (const f of files) {
    const buf = fs.readFileSync(f);
    const { status } = inspect(buf);
    if (status === 'utf8-no-bom') {
      if (fix) fs.writeFileSync(f, Buffer.concat([BOM, buf]));
      problems.push({ file: f, status, fixed: fix });
    } else if (status === 'non-utf8') problems.push({ file: f, status, fixed: false });
  }
  return { scanned: files.length, problems };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const fix = a.includes('--fix');
  const paths = a.filter((x) => x !== '--fix');
  if (!paths.length) { console.error('usage: ps1-bom-check.mjs <dir|file>... [--fix]'); process.exit(2); }
  const r = check(paths, { fix });
  for (const p of r.problems) console.log(`${p.fixed ? 'FIXED  ' : 'MISSING'} ${p.file} (${p.status}${p.status === 'non-utf8' ? ': legacy encoding, convert manually' : ''})`);
  console.log(`${r.scanned} PowerShell file(s) scanned, ${r.problems.length} need a BOM`);
  process.exit(r.problems.some((p) => !p.fixed) ? 1 : 0);
}
