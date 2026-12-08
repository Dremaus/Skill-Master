#!/usr/bin/env node
// Merge gate for `gh pr checks <n> --json name,state,bucket` output.
// PASS only if every required check is present and passing and nothing is
// pending or failing. Usage: node checks-gate.mjs <checks.json|-> [--require a,b,c]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PASS = new Set(['pass', 'success', 'skipping', 'neutral']);
const PENDING = new Set(['pending', 'queued', 'in_progress', 'expected', 'waiting']);

function norm(c) {
  const v = String(c.bucket ?? c.conclusion ?? c.state ?? '').toLowerCase();
  if (PASS.has(v)) return 'pass';
  if (PENDING.has(v)) return 'pending';
  if (v === 'cancel' || v === 'cancelled') return 'fail';
  return v ? 'fail' : 'pending';
}

export function gate(checks, required = []) {
  const reasons = [];
  if (!Array.isArray(checks) || !checks.length) reasons.push('no checks reported (absent checks are not passing)');
  const byName = new Map((checks || []).map((c) => [c.name, norm(c)]));
  for (const r of required) if (!byName.has(r)) reasons.push(`required check missing: ${r}`);
  for (const [name, s] of byName) {
    if (s === 'pending') reasons.push(`pending: ${name}`);
    if (s === 'fail') reasons.push(`failing: ${name}`);
  }
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const file = args[0];
  if (!file) { console.error('usage: checks-gate.mjs <checks.json|-> [--require a,b]'); process.exit(2); }
  const i = args.indexOf('--require');
  const required = i >= 0 ? String(args[i + 1] ?? '').split(',').map((s) => s.trim()).filter(Boolean) : [];
  const checks = JSON.parse(file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8'));
  const res = gate(checks, required);
  for (const r of res.reasons) console.log(r);
  console.log(res.pass ? 'GATE PASS' : 'GATE BLOCKED');
  process.exit(res.pass ? 0 : 1);
}
