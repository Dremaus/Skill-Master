import test from 'node:test';
import assert from 'node:assert/strict';
import { listTargets, resolveTarget } from '../lib/targets.mjs';

test('resolves global and project roots', () => {
  const global = resolveTarget('claude');
  assert.match(global.root.replace(/\\/g, '/'), /\.claude\/skills$/);
  assert.equal(global.scope, 'global');
  const project = resolveTarget('claude', { project: true });
  assert.match(project.root.replace(/\\/g, '/'), /\.claude\/skills$/);
  assert.equal(project.scope, 'project');
});

test('expands all targets without duplicate roots', () => {
  const all = resolveTarget('all', { project: true });
  assert.ok(all.length >= 8);
  const roots = new Set(all.map((target) => target.root));
  assert.equal(roots.size, all.length);
});

test('rejects unknown targets', () => {
  assert.throws(() => resolveTarget('nope'), /Unknown target/);
});

test('lists targets', () => {
  const targets = listTargets();
  assert.ok(targets.some((target) => target.id === 'claude'));
  assert.ok(targets.some((target) => target.id === 'codex'));
});
