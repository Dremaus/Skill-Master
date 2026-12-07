import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspect, check } from './ps1-bom-check.mjs';

test('inspect statuses', () => {
  assert.equal(inspect(Buffer.from('Write-Host "ok"')).status, 'ascii');
  assert.equal(inspect(Buffer.from('Write-Host "zażółć"')).status, 'utf8-no-bom');
  assert.equal(inspect(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('ł')])).status, 'utf8-bom');
  assert.equal(inspect(Buffer.from([0x41, 0xb3, 0x42])).status, 'non-utf8');
});

test('check and fix', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bom-'));
  fs.writeFileSync(path.join(d, 'a.ps1'), 'Write-Host "Gotowe — zażółć"');
  fs.writeFileSync(path.join(d, 'b.ps1'), 'Write-Host "ok"');
  fs.writeFileSync(path.join(d, 'c.txt'), 'zażółć');
  assert.equal(check([d]).problems.length, 1);
  const r = check([d], { fix: true });
  assert.equal(r.problems[0].fixed, true);
  assert.equal(check([d]).problems.length, 0);
  assert.equal(fs.readFileSync(path.join(d, 'a.ps1'))[0], 0xef);
});
