import test from 'node:test';
import assert from 'node:assert/strict';
import { scan } from './slogan-scan.mjs';

test('detects contrast slogans', () => {
  const f = scan([{ file: 'a.md', content: 'To nie jest kolejna aplikacja, to rewolucja.\n\nOferujemy nie tylko serwis, ale także doradztwo.\n\nNie chodzi o cenę.' }]);
  const ids = f.filter((x) => x.kind === 'slogan').map((x) => x.id);
  assert.ok(ids.includes('to-nie-to'));
  assert.ok(ids.includes('nie-tylko-ale'));
  assert.ok(ids.includes('nie-chodzi-o'));
});

test('plain copy passes; repeats and long sentences are found', () => {
  assert.deepEqual(scan([{ file: 'ok.html', content: '<p>Serwisujemy pompy ciepła w promieniu 50 km.</p><p>Termin ustalamy telefonicznie.</p>' }]), []);
  const same = 'Montujemy instalacje fotowoltaiczne dla domów i firm.';
  const f = scan([{ file: 'a.md', content: same }, { file: 'b.md', content: same }], { maxWords: 5 });
  assert.ok(f.some((x) => x.kind === 'repeat' && x.file === 'b.md'));
  assert.ok(f.some((x) => x.kind === 'long'));
});
