import test from 'node:test';
import assert from 'node:assert/strict';
import { lintHtml } from './email-html-lint.mjs';

test('flags unsafe constructs', () => {
  const ids = lintHtml('<style>.a{}</style>\n<div style="display:flex">\n<svg></svg>\n<p style="color:var(--fg)">').map((f) => f.id);
  for (const id of ['style-tag', 'flex-grid', 'svg', 'css-var']) assert.ok(ids.includes(id), id);
});

test('accepts table layout with inline styles', () => {
  assert.deepEqual(lintHtml('<table role="presentation" width="600"><tr><td style="font-family:Arial,sans-serif;color:#222;padding:8px">Hi</td></tr></table>'), []);
});
