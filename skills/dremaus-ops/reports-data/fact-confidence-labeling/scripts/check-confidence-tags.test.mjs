import test from 'node:test';
import assert from 'node:assert/strict';
import { untagged } from './check-confidence-tags.mjs';

const md = `# Report
## Facts
- Generator 19 kW [W, p. 112]
- Same breaker family [Ś: as p. 40]
- Fuel tank size [N]
- Cable cross-section 16 mm2
### Sub
1. nested untagged
## Notes
- free text here
`;

test('finds untagged bullets only inside the section', () => {
  const r = untagged(md, 'Facts');
  assert.deepEqual(r.map((x) => x.text), ['- Cable cross-section 16 mm2', '1. nested untagged']);
});

test('whole document when no section is given', () => {
  assert.equal(untagged(md).length, 3);
});
