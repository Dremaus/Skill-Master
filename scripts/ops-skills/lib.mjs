// Shared helpers for the dremaus-ops skill tooling.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OPS_ROOT = path.join(REPO_ROOT, 'skills', 'dremaus-ops');

const SKIP_DIRS = new Set(['.git', 'node_modules', '.cache', 'dist']);

export function walk(dir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

// Skill folders under skills/dremaus-ops/<domain>/<skill>/SKILL.md
export function listOpsSkills(root = OPS_ROOT) {
  return walk(root)
    .filter((file) => path.basename(file) === 'SKILL.md')
    .map((file) => path.dirname(file))
    .sort();
}

export function readText(file) {
  return fs.readFileSync(file, 'utf8');
}
