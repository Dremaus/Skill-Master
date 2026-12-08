#!/usr/bin/env node
// Extracts Polish legal references (art. / § / ust. / pkt / lit.) including
// lists ("ust. 1 i 2", "pkt 1, 3 oraz 5") and ranges ("art. 5-7") and prints
// normalised keys like art:10/ust:2/pkt:3/lit:a with the line number.
// Usage: node extract-refs.mjs file.txt [--unique]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const NUM = String.raw`\d+[a-z]{0,2}`;
const LIT = String.raw`[a-z]{1,2}\)?`;
const SEP = String.raw`\s*(?:,|\bi\b|\boraz\b|\blub\b|-|–|—)\s*`;
const list = (item) => `${item}(?:${SEP}${item})*`;
const LEVELS = [
  { key: 'art', marker: String.raw`art\.|artykuł(?:u|em)?`, item: NUM },
  { key: 'par', marker: '§', item: NUM },
  { key: 'ust', marker: String.raw`ust\.`, item: NUM },
  { key: 'pkt', marker: String.raw`pkt\.?`, item: NUM },
  { key: 'lit', marker: String.raw`lit\.`, item: LIT }
];
const PART = (l) => String.raw`(?:${l.marker})\s*(${list(l.item)})`;
const CHAIN = new RegExp(String.raw`(?<![\p{L}\d])(?:${PART(LEVELS[0])}|${PART(LEVELS[1])})?(?:\s*${PART(LEVELS[2])})?(?:\s*${PART(LEVELS[3])})?(?:\s*${PART(LEVELS[4])})?`, 'giu');

export function expandList(text, isLit = false) {
  const items = [];
  const tokens = text.split(/\s*(,|\bi\b|\boraz\b|\blub\b|-|–|—)\s*/);
  for (let k = 0; k < tokens.length; k += 2) {
    const tok = tokens[k].replace(/\)$/, '');
    const sep = tokens[k - 1];
    if (sep && /^[-–—]$/.test(sep) && items.length) {
      const prev = items[items.length - 1];
      if (isLit && /^[a-z]$/.test(prev) && /^[a-z]$/.test(tok)) {
        for (let c = prev.charCodeAt(0) + 1; c <= tok.charCodeAt(0); c += 1) items.push(String.fromCharCode(c));
        continue;
      }
      if (/^\d+$/.test(prev) && /^\d+$/.test(tok) && Number(tok) > Number(prev) && Number(tok) - Number(prev) <= 50) {
        for (let n = Number(prev) + 1; n <= Number(tok); n += 1) items.push(String(n));
        continue;
      }
    }
    if (tok) items.push(tok);
  }
  return items;
}

export function extractRefs(text) {
  const out = [];
  text.split(/\r?\n/).forEach((line, li) => {
    for (const m of line.matchAll(CHAIN)) {
      if (!m[0].trim()) continue;
      const groups = [['art', m[1]], ['par', m[2]], ['ust', m[3]], ['pkt', m[4]], ['lit', m[5]]].filter(([, v]) => v);
      let keys = [''];
      for (const [k, v] of groups) {
        const items = expandList(v.toLowerCase(), k === 'lit');
        keys = keys.flatMap((prefix) => items.map((it) => `${prefix}${prefix ? '/' : ''}${k}:${it}`));
      }
      for (const key of keys) out.push({ line: li + 1, key, raw: m[0].trim() });
    }
  });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  if (!a[0]) { console.error('usage: extract-refs.mjs file.txt [--unique]'); process.exit(2); }
  const refs = extractRefs(fs.readFileSync(a[0], 'utf8'));
  if (a.includes('--unique')) for (const k of [...new Set(refs.map((r) => r.key))].sort()) console.log(k);
  else for (const r of refs) console.log(`${r.line}\t${r.key}\t${r.raw}`);
}
