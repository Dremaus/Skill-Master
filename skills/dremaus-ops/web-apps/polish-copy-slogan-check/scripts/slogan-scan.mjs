#!/usr/bin/env node
// Flags template-like Polish marketing copy in HTML / Markdown / text files:
//   slogan   contrast formulas ("To nie X, to Y", "Nie X. Y.", "nie tylko X, ale Y",
//            "Nie chodzi o X", "Zamiast X - Y", "Bez X. Bez Y.")
//   repeat   the same sentence in more than one place
//   long     sentences longer than --max-words (default 30)
// Usage: node slogan-scan.mjs [--max-words 30] <file>...
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const SLOGANS = [
  { id: 'to-nie-to', re: /\bto nie (jest )?[^.,;!?]{1,60}[,—–-]\s*to\b/i },
  { id: 'nie-tylko-ale', re: /\bnie tylko\b[^.!?]{1,80}\b(ale|lecz)( także| też| i)?\b/i },
  { id: 'nie-chodzi-o', re: /\bnie chodzi o\b/i },
  { id: 'zamiast-dash', re: /\bzamiast\b[^.!?]{1,60}\s[—–-]\s/i },
  { id: 'bez-bez', re: /\bbez [^.!?]{1,40}\.\s*bez [^.!?]{1,40}\./i },
  { id: 'nie-x-kropka', re: /(^|[.!?]\s+)nie [^.!?,]{1,40}\.\s+[A-ZĄĆĘŁŃÓŚŹŻ][^.!?]{1,60}\./ }
];

export function toText(content, file = '') {
  let t = content;
  if (/\.html?$/i.test(file)) t = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|h\d|li|div|section)>/gi, '.\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  if (/\.md$/i.test(file)) t = t.replace(/```[\s\S]*?```/g, ' ').replace(/^#+\s*/gm, '').replace(/[*_`>]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  return t.replace(/[ \t]+/g, ' ');
}

export function sentences(text) {
  return text.split(/(?<=[.!?])\s+|\n{2,}|\.\n/).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.split(' ').length >= 3);
}

export function scan(files, { maxWords = 30 } = {}) {
  const findings = [];
  const seen = new Map();
  for (const { file, content } of files) {
    const text = toText(content, file);
    for (const block of text.split(/\n/)) {
      for (const sl of SLOGANS) if (sl.re.test(block)) findings.push({ file, kind: 'slogan', id: sl.id, text: block.trim().slice(0, 120) });
    }
    for (const s of sentences(text)) {
      const words = s.split(' ').length;
      if (words > maxWords) findings.push({ file, kind: 'long', id: `${words} words`, text: s.slice(0, 120) });
      const key = s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '');
      if (key.split(' ').length >= 5) {
        if (seen.has(key)) findings.push({ file, kind: 'repeat', id: `also in ${seen.get(key)}`, text: s.slice(0, 120) });
        else seen.set(key, file);
      }
    }
  }
  return findings;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const mi = a.indexOf('--max-words');
  const maxWords = mi >= 0 ? Number(a.splice(mi, 2)[1]) : 30;
  if (!a.length) { console.error('usage: slogan-scan.mjs [--max-words n] <file>...'); process.exit(2); }
  const f = scan(a.map((file) => ({ file, content: fs.readFileSync(file, 'utf8') })), { maxWords });
  for (const x of f) console.log(`${x.file}: [${x.kind}:${x.id}] ${x.text}`);
  console.log(f.length ? `${f.length} finding(s) - rewrite in plain, concrete language` : 'no slogan patterns found');
  process.exit(f.length ? 1 : 0);
}
