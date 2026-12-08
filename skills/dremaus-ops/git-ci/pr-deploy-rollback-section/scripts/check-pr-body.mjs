#!/usr/bin/env node
// Checks that a PR body has non-empty Deploy, Verify and Rollback sections
// (English or Polish headings). Usage: node check-pr-body.mjs <file|->
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const SECTIONS = {
  deploy: /^(deploy(ment)?|wdro[żz]enie)\b/i,
  verify: /^(verify|verification|weryfikacja|testy?)\b/i,
  rollback: /^(rollback|roll back|wycofanie|przywr[óo]cenie)\b/i
};
const PLACEHOLDER = /^(-\s*)?(tbd|todo|n\/a|\.\.\.|<[^>]*>|-)?\s*$/i;

export function checkBody(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const found = {};
  let current = null;
  for (const line of lines) {
    const h = /^#{1,6}\s+(.*)$/.exec(line);
    if (h) {
      current = Object.keys(SECTIONS).find((k) => SECTIONS[k].test(h[1].trim())) ?? null;
      if (current) found[current] = found[current] ?? [];
      continue;
    }
    if (current && line.trim() && !PLACEHOLDER.test(line.trim()) && !line.trim().startsWith('<!--')) found[current].push(line);
  }
  const problems = [];
  for (const key of Object.keys(SECTIONS)) {
    if (!found[key]) problems.push(`missing section: ${key}`);
    else if (!found[key].length) problems.push(`empty section: ${key}`);
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const file = process.argv[2];
  if (!file) { console.error('usage: check-pr-body.mjs <file|->'); process.exit(2); }
  const text = file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8');
  const problems = checkBody(text);
  for (const p of problems) console.log(p);
  console.log(problems.length ? 'PR body: FAILED' : 'PR body: deploy, verify and rollback present');
  process.exit(problems.length ? 1 : 0);
}
