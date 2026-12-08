import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanScript, scanPaths } from './find-pipefail-grep.mjs';

test('flags grep -q pipe under pipefail', () => {
  const f = scanScript('#!/bin/bash\nset -euo pipefail\nprintf "%s" "$body" | grep -q "$m"\n');
  assert.equal(f.length, 1);
  assert.equal(f[0].line, 3);
});

test('ignores here-string and scripts without pipefail', () => {
  assert.equal(scanScript('set -euo pipefail\ngrep -q x <<<"$body"\n').length, 0);
  assert.equal(scanScript('set -e\ncurl -s u | grep -q x\n').length, 0);
});

test('flags head and awk exit, respects set +o pipefail and PIPESTATUS', () => {
  const text = 'set -o pipefail\ncmd | head -n 1\ncmd | awk \'{print; exit}\'\nset +o pipefail\ncmd | grep -q y\n';
  assert.deepEqual(scanScript(text).map((f) => f.line), [2, 3]);
  assert.equal(scanScript('set -o pipefail\n{ c | grep -q x; } || [ "${PIPESTATUS[0]}" -eq 141 ]\n').length, 0);
});

test('scanPaths walks directories and detects shebang scripts', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-'));
  fs.writeFileSync(path.join(dir, 'smoke'), '#!/usr/bin/env bash\nset -o pipefail\ncurl -s x | grep -q ok\n');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'set -o pipefail\na | grep -q b\n');
  const f = scanPaths([dir]);
  assert.equal(f.length, 1);
  assert.match(f[0].file, /smoke$/);
});
