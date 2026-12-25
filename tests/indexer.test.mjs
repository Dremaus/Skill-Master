import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildCatalog, renderCatalogMarkdown } from '../lib/indexer.mjs';

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'skill-master-index-'));
  const skills = path.join(root, 'skills', 'demo');
  await fs.mkdir(skills, { recursive: true });
  await fs.writeFile(path.join(skills, 'SKILL.md'), [
    '---',
    'name: demo-skill',
    'description: A demo skill for indexing and PDF work.',
    'license: MIT',
    '---',
    '',
    '# Demo'
  ].join('\n'));
  await fs.writeFile(path.join(skills, 'run.py'), 'print("demo")\n');
  await fs.mkdir(path.join(skills, 'references'), { recursive: true });
  await fs.writeFile(path.join(skills, 'references', 'notes.md'), '# Notes\n');
  await fs.writeFile(path.join(root, 'sources.json'), JSON.stringify({
    version: 1,
    sources: [{
      id: 'demo',
      name: 'Demo Source',
      description: 'Fixture source',
      homepage: 'https://example.test',
      repo: 'https://example.test/demo.git',
      ref: 'main',
      license: 'MIT',
      vendorPath: 'skills',
      tags: ['fixture'],
      enabled: true
    }]
  }, null, 2));
  return root;
}

test('indexes vendored skills with metadata, tags and file flags', async (t) => {
  const root = await fixture();
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const catalog = await buildCatalog(root);
  assert.equal(catalog.stats.totalSkills, 1);
  assert.equal(catalog.skills[0].id, 'demo/demo');
  assert.equal(catalog.skills[0].source, 'demo');
  assert.equal(catalog.skills[0].installName, 'demo-skill');
  assert.equal(catalog.skills[0].hasScripts, true);
  assert.equal(catalog.skills[0].hasReferences, true);
  assert.equal(catalog.skills[0].fileCount, 3);
  assert.ok(catalog.skills[0].tags.includes('pdf'));
  assert.equal(catalog.skills[0].license, 'MIT');
  assert.match(renderCatalogMarkdown(catalog), /demo\/demo/);
});

test('reports missing sources without failing the build', async (t) => {
  const root = await fixture();
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.rm(path.join(root, 'skills'), { recursive: true, force: true });
  const catalog = await buildCatalog(root);
  assert.equal(catalog.stats.totalSkills, 0);
  assert.equal(catalog.missingSources[0].id, 'demo');
});

test('prefixes cross-source install names when prefixCollisions is enabled', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'skill-master-collisions-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  for (const source of ['first', 'second']) {
    const dir = path.join(root, 'skills', source, 'shared');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'SKILL.md'), [
      '---',
      'name: shared',
      `description: Shared skill in ${source}.`,
      'license: MIT',
      '---',
      '',
      `# ${source}`
    ].join('\n'));
  }
  await fs.writeFile(path.join(root, 'sources.json'), JSON.stringify({
    version: 1,
    sources: [
      {
        id: 'first',
        name: 'First',
        homepage: 'https://example.test',
        repo: 'https://example.test/first.git',
        ref: 'main',
        license: 'MIT',
        vendorPath: 'skills/first',
        tags: ['fixture'],
        enabled: true
      },
      {
        id: 'second',
        name: 'Second',
        homepage: 'https://example.test',
        repo: 'https://example.test/second.git',
        ref: 'main',
        license: 'MIT',
        vendorPath: 'skills/second',
        prefixCollisions: true,
        tags: ['fixture'],
        enabled: true
      }
    ]
  }, null, 2));

  const catalog = await buildCatalog(root);
  const byId = new Map(catalog.skills.map((skill) => [skill.id, skill]));
  assert.equal(byId.get('first/shared').installName, 'shared');
  assert.equal(byId.get('second/shared').installName, 'second-shared');
});
