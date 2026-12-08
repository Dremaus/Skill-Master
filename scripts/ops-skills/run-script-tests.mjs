#!/usr/bin/env node
// Runs every scripts/*.test.mjs inside skills/dremaus-ops with node --test.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { OPS_ROOT, REPO_ROOT, walk, toPosix } from './lib.mjs';

const tests = walk(OPS_ROOT)
  .filter((f) => f.endsWith('.test.mjs') && f.split(path.sep).includes('scripts'))
  .sort();

if (!tests.length) {
  console.log('script tests: none found');
  process.exit(0);
}

const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...tests], {
  cwd: REPO_ROOT,
  stdio: 'inherit'
});
console.log(`\nscript tests: ${tests.length} file(s): ${tests.map((t) => toPosix(path.relative(OPS_ROOT, t))).join(', ')}`);
process.exit(result.status ?? 1);
