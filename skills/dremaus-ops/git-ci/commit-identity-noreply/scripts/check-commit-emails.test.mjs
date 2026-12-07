import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { isNoreply, check } from './check-commit-emails.mjs';

test('isNoreply', () => {
  assert.ok(isNoreply('123+bot@users.noreply.github.com'));
  assert.ok(!isNoreply('someone@example.com'));
  assert.ok(isNoreply('someone@example.com', ['someone@example.com']));
});

test('check flags commits and co-author trailers with other e-mails', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ce-'));
  const git = (args, env = {}) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', env: { ...process.env, ...env } });
  git(['init', '-q']);
  const good = { GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@users.noreply.github.com', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@users.noreply.github.com' };
  git(['commit', '-q', '--allow-empty', '-m', 'base'], good);
  const base = git(['rev-parse', 'HEAD']).trim();
  git(['commit', '-q', '--allow-empty', '-m', 'ok'], good);
  assert.equal(check(`${base}..HEAD`, { repo: dir }).length, 0);
  git(['commit', '-q', '--allow-empty', '-m', 'x\n\nCo-authored-by: P <p@example.org>'], good);
  git(['commit', '-q', '--allow-empty', '-m', 'y'], { ...good, GIT_AUTHOR_EMAIL: 'dev@example.net' });
  const bad = check(`${base}..HEAD`, { repo: dir });
  assert.equal(bad.length, 2);
});
