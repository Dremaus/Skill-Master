import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peselValid, nipValid, ibanValid, scanContent, scanPaths } from './pii-scan.mjs';

// Synthetic identifiers are generated at runtime so the test file itself stays clean.
function makePesel(prefix) {
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const sum = w.reduce((a, x, i) => a + x * Number(prefix[i]), 0);
  return prefix + String((10 - (sum % 10)) % 10);
}
function makeNip(prefix) {
  for (let i = 0; i < 100; i += 1) {
    const p = String(Number(prefix) + i).padStart(9, '0');
    const c = [6, 5, 7, 2, 3, 4, 5, 6, 7].reduce((a, x, k) => a + x * Number(p[k]), 0) % 11;
    if (c !== 10) return p + c;
  }
  throw new Error('no nip');
}
function makeIban(bban) {
  const r = (bban + 'PL00').replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let m = 0; for (const ch of r) m = (m * 10 + Number(ch)) % 97;
  return 'PL' + String(98 - m).padStart(2, '0') + bban;
}
const pesel = makePesel('9001011234');
const nip = makeNip('123456789');
const iban = makeIban('1090101400000712198128' + '74'.slice(0, 2));
const mail = ['jan.kowalski', 'example.com'].join('@');
const phone = ['+48', '600', '100', '200'].join(' ');

test('checksums', () => {
  assert.ok(peselValid(pesel));
  assert.ok(!peselValid(pesel.slice(0, 10) + String((Number(pesel[10]) + 1) % 10)));
  assert.ok(nipValid(nip));
  assert.ok(ibanValid(iban));
});

test('csv report counts per column and never contains values', () => {
  const csv = `name;contact;id\nA;${mail};${pesel}\nB;${phone};${nip}\nC;none;${iban}\n`;
  const r = scanContent('leads.csv', csv);
  const get = (field, type) => r.find((x) => x.field === field && x.type === type)?.count;
  assert.equal(get('column:contact', 'email'), 1);
  assert.equal(get('column:contact', 'phone'), 1);
  assert.equal(get('column:id', 'pesel'), 1);
  assert.equal(get('column:id', 'nip'), 1);
  assert.equal(get('column:id', 'iban'), 1);
  assert.ok(!JSON.stringify(r).includes(pesel));
});

test('json key paths and directory walk', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pii-'));
  fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify({ leads: [{ email: mail }, { email: 'n/a' }] }));
  fs.writeFileSync(path.join(dir, 'clean.txt'), 'version 1.2.3, 42 items, order 12345');
  const r = scanPaths([dir]);
  assert.equal(r.length, 1);
  assert.equal(r[0].field, 'key:leads[].email');
});
