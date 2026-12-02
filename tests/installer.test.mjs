import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  exportSkills,
  installSkills,
  installedSkills,
  resolveSelectors,
  uninstallSkills
} from '../lib/installer.mjs';

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'skill-master-install-'));
  const source = path.join(root, 'skills', 'demo');
  await fs.mkdir(source, { recursive: true });
  await fs.writeFile(path.join(source, 'SKILL.md'), [
    '---',
    'name: demo-skill',
    'description: Demo install.',
    'license: MIT',
    '---',
    '',
    '# Demo'
  ].join('\n'));
  const project = path.join(root, 'project');
  await fs.mkdir(project, { recursive: true });
  const catalog = {
    skills: [{
      id: 'demo/demo-skill',
      name: 'demo-skill',
      installName: 'demo-skill',
      description: 'Demo install.',
      source: 'demo',
      sourceRoot: 'skills/demo',
      path: '.',
      license: 'MIT',
      tags: ['demo'],
      hash: '0'.repeat(64),
      version: null,
      fileCount: 1,
      sizeBytes: 1,
      hasScripts: false,
      hasReferences: false,
      hasAssets: false,
      hasExamples: false
    }]
  };
  return { root, project, catalog };
}

test('resolves ids and unique names', async (t) => {
  const { root, catalog } = await fixture();
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  assert.equal(resolveSelectors(catalog, ['demo/demo-skill'])[0].id, 'demo/demo-skill');
  assert.equal(resolveSelectors(catalog, ['demo-skill'])[0].id, 'demo/demo-skill');
  assert.throws(() => resolveSelectors(catalog, ['missing']), /Unknown skill/);
});

test('installs, records and removes a skill in a project root', async (t) => {
  const { root, project, catalog } = await fixture();
  const previous = process.cwd();
  process.chdir(project);
  t.after(async () => {
    process.chdir(previous);
    await fs.rm(root, { recursive: true, force: true });
  });

  const summary = await installSkills({
    repoRoot: root,
    catalog,
    selectors: ['demo-skill'],
    target: 'claude',
    project: true,
    logger: () => {}
  });
  assert.equal(summary[0].installed, 1);
  assert.equal(await fs.readFile(path.join(project, '.claude', 'skills', 'demo-skill', 'SKILL.md'), 'utf8').then((text) => text.includes('Demo install.')), true);
  const manifest = JSON.parse(await fs.readFile(path.join(project, '.claude', 'skills', '.skill-master.json'), 'utf8'));
  assert.ok(manifest.skills['demo/demo-skill']);
  const installed = await installedSkills('claude', true);
  assert.equal(installed[0].skills.length, 1);

  const removed = await uninstallSkills({
    repoRoot: root,
    catalog,
    selectors: ['demo/demo-skill'],
    target: 'claude',
    project: true,
    logger: () => {}
  });
  assert.equal(removed[0].removed, 1);
  await assert.rejects(fs.access(path.join(project, '.claude', 'skills', 'demo-skill')));
});

test('exports a browsable source/skill tree', async (t) => {
  const { root, catalog } = await fixture();
  const out = path.join(root, 'export');
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const summary = await exportSkills({
    repoRoot: root,
    catalog,
    outDir: out,
    all: true,
    logger: () => {}
  });
  assert.equal(summary.exported, 1);
  assert.equal(await fs.readFile(path.join(out, 'demo', 'demo-skill', 'SKILL.md'), 'utf8').then((text) => text.includes('Demo install.')), true);
  const manifest = JSON.parse(await fs.readFile(path.join(out, '.skill-master-export.json'), 'utf8'));
  assert.equal(manifest.exported, 1);
});

test('does not overwrite an unmanaged directory without force', async (t) => {
  const { root, project, catalog } = await fixture();
  const previous = process.cwd();
  process.chdir(project);
  t.after(async () => {
    process.chdir(previous);
    await fs.rm(root, { recursive: true, force: true });
  });
  await fs.mkdir(path.join(project, '.claude', 'skills', 'demo-skill'), { recursive: true });
  await assert.rejects(installSkills({
    repoRoot: root,
    catalog,
    selectors: ['demo-skill'],
    target: 'claude',
    project: true,
    logger: () => {}
  }), /unmanaged|already contains/);
});
