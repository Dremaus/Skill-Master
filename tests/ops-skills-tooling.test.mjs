// Tests for the dremaus-ops skill tooling: lint and privacy scan.
// Fake secrets are assembled at runtime so this file never contains one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lintSkill } from '../scripts/ops-skills/lint.mjs';
import { scanText, peselValid, loadDenylist } from '../scripts/ops-skills/privacy-scan.mjs';

function makeSkill(name, { description, body, evals, scripts = {} } = {}) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ops-lint-')), name);
  fs.mkdirSync(path.join(dir, 'evals'), { recursive: true });
  const desc = description ?? 'Checks a thing safely. Use when a thing must be checked before release.';
  fs.writeFileSync(path.join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: ${desc}\nlicense: MIT\n---\n\n# T\n\n${body ?? '## When to use\n\nx\n\n## Procedure\n\n1. x\n\n## Pitfalls\n\n- x\n\n## Verification\n\n- x\n'}`);
  fs.writeFileSync(path.join(dir, 'evals', 'evals.json'), JSON.stringify(evals ?? {
    skill: name,
    should_trigger: ['please check the thing before release', 'is the thing safe to release now?'],
    should_not_trigger: ['write me a poem about the sea'],
    tasks: [{ prompt: 'Check the thing in this repo before release.', checklist: ['runs the check', 'reports result'] }]
  }));
  for (const [file, content] of Object.entries(scripts)) {
    fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'scripts', file), content);
  }
  return dir;
}

test('lint accepts a well-formed skill', () => {
  assert.deepEqual(lintSkill(makeSkill('good-skill')), []);
});

test('lint rejects name mismatch, missing trigger phrase and missing sections', () => {
  const errs = lintSkill(makeSkill('bad-skill', { description: 'Does stuff.', body: '## Procedure\n\n1. x\n' })).join('\n');
  assert.match(errs, /Use when/i);
  assert.match(errs, /When to use/);
  assert.match(errs, /Verification/);
});

test('lint requires evals and script tests', () => {
  const dir = makeSkill('eval-skill', {
    evals: { skill: 'eval-skill', should_trigger: ['only one prompt here'], should_not_trigger: [], tasks: [] },
    body: '## When to use\n\nx\n\n## Procedure\n\n1. run `scripts/tool.mjs`\n\n## Pitfalls\n\n- x\n\n## Verification\n\n- x\n',
    scripts: { 'tool.mjs': 'export const x = 1;\n' }
  });
  const errs = lintSkill(dir).join('\n');
  assert.match(errs, /should_trigger/);
  assert.match(errs, /should_not_trigger/);
  assert.match(errs, /tool\.test\.mjs/);
});

test('privacy scan flags tokens, private IPs, e-mails and user paths', () => {
  const ghToken = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
  const privateIp = [192, 168, 7, 21].join('.');
  const mail = ['someone', 'gmail.com'].join('@');
  const bs = String.fromCharCode(92);
  const userPath = ['C:', 'Users', 'janek', 'Documents'].join(bs);
  const rules = (t) => scanText(t).map((f) => f.rule);
  assert.ok(rules(`token=${ghToken}`).includes('github-token'));
  assert.ok(rules(`ssh admin@${privateIp}`).includes('ip-address'));
  assert.ok(rules(`contact ${mail}`).includes('email'));
  assert.ok(rules(`open ${userPath}`).includes('personal-windows-path'));
  assert.ok(rules(['-----BEGIN', 'OPENSSH PRIVATE KEY-----'].join(' ')).includes('private-key'));
});

test('privacy scan allows placeholders and documentation values', () => {
  const clean = [
    'ssh <user>@<host>', 'curl https://example.com', 'listen 127.0.0.1:8080', 'route 10.0.0.0/8',
    'doc address 203.0.113.10', 'mail ops@example.com', ['C:', 'Users', '<you>', 'repo'].join(String.fromCharCode(92)), 'TOKEN=${TOKEN}', 'version 1.2.3-beta'
  ].join('\n');
  assert.deepEqual(scanText(clean), []);
});

test('privacy scan redacts matches and honours the deny-list', () => {
  const ghToken = 'gh' + 'p_' + 'Z9y8X7w6V5u4T3s2R1q0P9o8N7m6L5k4J3i2';
  const [f] = scanText(ghToken);
  assert.ok(!f.match.includes(ghToken.slice(6, 20)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deny-'));
  const file = path.join(dir, 'deny.txt');
  fs.writeFileSync(file, '# comment\nAcmeHost\n');
  const deny = loadDenylist(file);
  assert.equal(scanText('connect to acmehost now', { denylist: deny }).length, 1);
  assert.equal(scanText('connect to acmehostess', { denylist: deny }).length, 0);
});

test('PESEL checksum', () => {
  const prefix = '4405140135';
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const sum = w.reduce((a, x, i) => a + x * Number(prefix[i]), 0);
  const valid = prefix + String((10 - (sum % 10)) % 10);
  assert.equal(peselValid(valid), true);
  assert.equal(peselValid(prefix + String((Number(valid[10]) + 1) % 10)), false);
});
