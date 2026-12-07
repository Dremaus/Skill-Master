#!/usr/bin/env node
// Scans CSV / JSON / text files for personal data and reports counts per
// file, column (CSV) or JSON key path, and type. Values are NEVER printed.
// Types: email, phone (PL), pesel, nip, iban (checksum-validated where possible).
// Usage: node pii-scan.mjs <file|dir>...   exit 1 if anything is found.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function peselValid(s) {
  if (!/^\d{11}$/.test(s)) return false;
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const sum = w.reduce((a, x, i) => a + x * Number(s[i]), 0);
  if ((10 - (sum % 10)) % 10 !== Number(s[10])) return false;
  const month = Number(s.slice(2, 4)) % 20;
  const day = Number(s.slice(4, 6));
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

export function nipValid(s) {
  const d = s.replace(/[-\s]/g, '');
  if (!/^\d{10}$/.test(d)) return false;
  const w = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  const c = w.reduce((a, x, i) => a + x * Number(d[i]), 0) % 11;
  return c !== 10 && c === Number(d[9]);
}

export function ibanValid(s) {
  const d = s.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(d)) return false;
  const r = (d.slice(4) + d.slice(0, 4)).replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let m = 0;
  for (const ch of r) m = (m * 10 + Number(ch)) % 97;
  return m === 1;
}

const DETECTORS = [
  { type: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ok: () => true },
  { type: 'iban', re: /\b(?:PL)?\d{2}(?:[ ]?\d{4}){6}\b|\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}(?:[ ]?[A-Z0-9]{1,3})?\b/g, ok: (m) => ibanValid(/^\d/.test(m) ? 'PL' + m : m) },
  { type: 'pesel', re: /\b\d{11}\b/g, ok: peselValid },
  { type: 'nip', re: /\b\d{3}-?\d{3}-?\d{2}-?\d{2}\b|\b\d{3}-\d{2}-\d{2}-\d{3}\b/g, ok: nipValid },
  { type: 'phone', re: /(?<![\d-])(?:\+48[ -]?)?(?:\d{3}[ -]?\d{3}[ -]?\d{3})(?![\d-])/g, ok: (m) => !nipValid(m) }
];

export function scanValue(value) {
  const found = {};
  let text = String(value);
  for (const d of DETECTORS) {
    text = text.replace(d.re, (m) => {
      if (!d.ok(m)) return m;
      found[d.type] = (found[d.type] ?? 0) + 1;
      return ' '.repeat(m.length);
    });
  }
  return found;
}

function add(report, field, found) {
  for (const [type, n] of Object.entries(found)) {
    const key = `${field}\u0000${type}`;
    report.set(key, (report.get(key) ?? 0) + n);
  }
}

function splitCsvLine(line, sep) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}

export function scanContent(name, text) {
  const report = new Map();
  const ext = path.extname(name).toLowerCase();
  if (ext === '.csv') {
    const lines = text.replace(/\r/g, '').split('\n').filter(Boolean);
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
    const head = splitCsvLine(lines[0], sep);
    for (const l of lines.slice(1)) splitCsvLine(l, sep).forEach((v, i) => add(report, `column:${head[i] ?? i}`, scanValue(v)));
  } else if (ext === '.json') {
    const walkJson = (v, p) => {
      if (Array.isArray(v)) v.forEach((x) => walkJson(x, `${p}[]`));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walkJson(x, p ? `${p}.${k}` : k);
      else if (v !== null && v !== undefined) add(report, `key:${p || '$'}`, scanValue(v));
    };
    walkJson(JSON.parse(text), '');
  } else {
    text.split(/\r?\n/).forEach((l) => add(report, 'text', scanValue(l)));
  }
  return [...report].map(([k, count]) => { const [field, type] = k.split('\u0000'); return { file: name, field, type, count }; });
}

export function scanPaths(paths) {
  const files = [];
  const walk = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) if (!['.git', 'node_modules'].includes(e)) walk(path.join(p, e)); }
    else if (/\.(csv|json|txt|md|tsv|log|html)$/i.test(p)) files.push(p);
  };
  paths.forEach(walk);
  return files.flatMap((f) => scanContent(f, fs.readFileSync(f, 'utf8')));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (!args.length) { console.error('usage: pii-scan.mjs <file|dir>...'); process.exit(2); }
  const res = scanPaths(args);
  for (const r of res) console.log(`${r.file}\t${r.field}\t${r.type}\t${r.count}`);
  console.log(res.length ? `PII found: ${res.reduce((a, r) => a + r.count, 0)} value(s) in ${new Set(res.map((r) => r.file)).size} file(s)` : 'no PII patterns found');
  process.exit(res.length ? 1 : 0);
}
