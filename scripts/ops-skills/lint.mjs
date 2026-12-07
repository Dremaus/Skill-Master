#!/usr/bin/env node
// Lint for skills/dremaus-ops: frontmatter, names, descriptions, links, evals
// and script tests. Exit code 1 on any error.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseSkillDocument } from '../../lib/frontmatter.mjs';
import { REPO_ROOT, OPS_ROOT, listOpsSkills, readText, toPosix, walk } from './lib.mjs';

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TRIGGER_RE = /\bUse (?:it )?when\b/i;
const MAX_DESCRIPTION = 1024;
const REQUIRED_SECTIONS = ['## When to use', '## Procedure', '## Pitfalls', '## Verification'];

export function lintSkill(dir, { allNames } = {}) {
  const errors = [];
  const rel = toPosix(path.relative(REPO_ROOT, dir));
  const folder = path.basename(dir);
  const skillFile = path.join(dir, 'SKILL.md');
  const raw = readText(skillFile);
  if (raw.includes('\r')) errors.push(`${rel}: SKILL.md must use LF line endings`);
  const parsed = parseSkillDocument(raw, { folderName: folder });
  for (const e of parsed.errors ?? []) errors.push(`${rel}: frontmatter: ${e}`);
  const data = parsed.data ?? {};
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) errors.push(`${rel}: name is missing`);
  else {
    if (name !== folder) errors.push(`${rel}: name "${name}" must match folder "${folder}"`);
    if (!NAME_RE.test(name)) errors.push(`${rel}: name "${name}" is not kebab-case`);
    if (name.length > 64) errors.push(`${rel}: name longer than 64 characters`);
  }
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (!description) errors.push(`${rel}: description is missing`);
  else {
    if (description.length > MAX_DESCRIPTION) errors.push(`${rel}: description is ${description.length} chars (max ${MAX_DESCRIPTION})`);
    if (!TRIGGER_RE.test(description)) errors.push(`${rel}: description must say "Use when ..." with trigger phrases`);
    if (/[<>]/.test(description)) errors.push(`${rel}: description must not contain angle brackets`);
  }
  if (data.license !== 'MIT') errors.push(`${rel}: license must be MIT`);
  const body = parsed.body ?? '';
  for (const section of REQUIRED_SECTIONS) {
    if (!body.includes(section)) errors.push(`${rel}: missing section "${section}"`);
  }
  if (body.split('\n').length > 500) errors.push(`${rel}: SKILL.md body longer than 500 lines`);

  // Internal links: [text](relative/path) must resolve inside the skill folder or repo.
  const linkRe = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let match;
  while ((match = linkRe.exec(body))) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split('#')[0];
    const resolved = path.resolve(dir, clean);
    if (!fs.existsSync(resolved)) errors.push(`${rel}: broken link ${target}`);
  }

  // Duplicate names across the whole repository.
  if (name && allNames) {
    const owners = allNames.get(name) ?? [];
    const others = owners.filter((p) => p !== skillFile);
    if (others.length) {
      errors.push(`${rel}: name "${name}" also used by ${others.map((p) => toPosix(path.relative(REPO_ROOT, p))).join(', ')}`);
    }
  }

  errors.push(...lintEvals(dir, rel));
  errors.push(...lintScripts(dir, rel));
  return errors;
}

export function lintEvals(dir, rel) {
  const errors = [];
  const file = path.join(dir, 'evals', 'evals.json');
  if (!fs.existsSync(file)) return [`${rel}: evals/evals.json is missing`];
  let evals;
  try {
    evals = JSON.parse(readText(file));
  } catch (error) {
    return [`${rel}: evals/evals.json is not valid JSON (${error.message})`];
  }
  const folder = path.basename(dir);
  if (evals.skill !== folder) errors.push(`${rel}: evals.skill must be "${folder}"`);
  const st = evals.should_trigger ?? [];
  const snt = evals.should_not_trigger ?? [];
  const tasks = evals.tasks ?? [];
  if (!Array.isArray(st) || st.length < 2) errors.push(`${rel}: need at least 2 should_trigger prompts`);
  if (!Array.isArray(snt) || snt.length < 1) errors.push(`${rel}: need at least 1 should_not_trigger prompt`);
  if (!Array.isArray(tasks) || tasks.length < 1) errors.push(`${rel}: need at least 1 task`);
  for (const [i, t] of (Array.isArray(tasks) ? tasks : []).entries()) {
    if (!t || typeof t.prompt !== 'string' || !t.prompt.trim()) errors.push(`${rel}: task ${i} has no prompt`);
    if (!Array.isArray(t?.checklist) || t.checklist.length < 2) errors.push(`${rel}: task ${i} needs a checklist with at least 2 items`);
  }
  for (const p of [...(Array.isArray(st) ? st : []), ...(Array.isArray(snt) ? snt : [])]) {
    if (typeof p !== 'string' || p.trim().length < 10) errors.push(`${rel}: eval prompt too short: ${JSON.stringify(p)}`);
  }
  return errors;
}

export function lintScripts(dir, rel) {
  const errors = [];
  const scripts = path.join(dir, 'scripts');
  const skillBody = readText(path.join(dir, 'SKILL.md'));
  for (const m of skillBody.matchAll(/`scripts\/([A-Za-z0-9._-]+)`/g)) {
    if (!fs.existsSync(path.join(scripts, m[1]))) errors.push(`${rel}: SKILL.md mentions scripts/${m[1]} but the file does not exist`);
  }
  if (!fs.existsSync(scripts)) return errors;
  const files = walk(scripts);
  const sources = files.filter((f) => /\.(mjs|js|py|sh)$/.test(f) && !/\.test\.mjs$/.test(f));
  const tests = files.filter((f) => /\.test\.mjs$/.test(f));
  if (!sources.length) errors.push(`${rel}: scripts/ has no script`);
  for (const src of sources) {
    const base = path.basename(src).replace(/\.(mjs|js|py|sh)$/, '');
    if (!tests.some((t) => path.basename(t).startsWith(`${base}.`))) {
      errors.push(`${rel}: script ${path.basename(src)} has no ${base}.test.mjs`);
    }
  }
  const body = readText(path.join(dir, 'SKILL.md'));
  for (const src of sources) {
    if (!body.includes(`scripts/${path.basename(src)}`)) errors.push(`${rel}: SKILL.md does not mention scripts/${path.basename(src)}`);
  }
  return errors;
}

export function collectAllNames(root = path.join(REPO_ROOT, 'skills')) {
  const names = new Map();
  for (const file of walk(root)) {
    if (path.basename(file) !== 'SKILL.md') continue;
    let parsed;
    try {
      parsed = parseSkillDocument(readText(file), { folderName: path.basename(path.dirname(file)) });
    } catch {
      continue;
    }
    const name = typeof parsed.data?.name === 'string' ? parsed.data.name.trim() : '';
    if (!name) continue;
    if (!names.has(name)) names.set(name, []);
    names.get(name).push(file);
  }
  return names;
}

function main() {
  const dirs = listOpsSkills(OPS_ROOT);
  if (!dirs.length) {
    console.error('no skills found under skills/dremaus-ops');
    process.exit(1);
  }
  const allNames = collectAllNames();
  let errors = [];
  for (const dir of dirs) errors = errors.concat(lintSkill(dir, { allNames }));
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\nlint: ${errors.length} error(s) in ${dirs.length} skill(s)`);
    process.exit(1);
  }
  console.log(`lint: ${dirs.length} skill(s) OK`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
