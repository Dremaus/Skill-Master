import test from 'node:test';
import assert from 'node:assert/strict';
import {
  descriptionFromBody,
  parseFrontmatterBlock,
  parseScalar,
  splitFrontmatter,
  validateFrontmatter
} from '../lib/frontmatter.mjs';

test('parses quoted, boolean, numeric and inline list scalars', () => {
  assert.equal(parseScalar('"hello: world"'), 'hello: world');
  assert.equal(parseScalar("'it''s fine'"), "it's fine");
  assert.equal(parseScalar('true'), true);
  assert.equal(parseScalar('42'), 42);
  assert.deepEqual(parseScalar('[a, "b c", d]'), ['a', 'b c', 'd']);
});

test('parses a skill frontmatter block', () => {
  const raw = [
    'name: demo-skill',
    'description: >-',
    '  A long description',
    '  split over two lines.',
    'license: MIT',
    'allowed-tools: [Read, Write]',
    'metadata:',
    '  version: "3"',
    '  opencode/slash: "true"'
  ].join('\n');
  const data = parseFrontmatterBlock(raw);
  assert.equal(data.name, 'demo-skill');
  assert.equal(data.description, 'A long description split over two lines.');
  assert.equal(data.license, 'MIT');
  assert.deepEqual(data['allowed-tools'], ['Read', 'Write']);
  assert.equal(data.metadata.version, '3');
  assert.equal(data.metadata['opencode/slash'], 'true');
});

test('parses literal block scalars', () => {
  const raw = ['description: |', '  line one', '  line two', 'name: x'].join('\n');
  const data = parseFrontmatterBlock(raw);
  assert.equal(data.description, 'line one\nline two');
  assert.equal(data.name, 'x');
});

test('splits frontmatter from the body', () => {
  const document = ['---', 'name: demo', 'description: Demo skill', '---', '', '# Demo', 'Body.'].join('\n');
  const split = splitFrontmatter(document);
  assert.equal(split.hasFrontmatter, true);
  assert.equal(split.data.name, 'demo');
  assert.match(split.body, /# Demo/);
});

test('reports missing and unterminated frontmatter', () => {
  assert.equal(splitFrontmatter('# no frontmatter').hasFrontmatter, false);
  const unterminated = splitFrontmatter('---\nname: demo\n');
  assert.equal(unterminated.hasFrontmatter, false);
  assert.match(unterminated.errors[0], /unterminated/i);
});

test('falls back to the first body paragraph for a description', () => {
  const body = '\n# Title\n\nThis is the real description.\nIt has two lines.\n\nSecond paragraph.';
  assert.equal(descriptionFromBody(body), 'This is the real description. It has two lines.');
});

test('validates names and descriptions without rejecting the skill', () => {
  const result = validateFrontmatter({
    name: 'Bad Name',
    description: 'x'
  }, { folderName: 'good-name' });
  assert.equal(result.errors.length, 0);
  assert.ok(result.warnings.some((warning) => warning.includes('kebab-case')));
});
