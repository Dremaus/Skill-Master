import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkDist } from './check-pwa-base.mjs';

function makeDist({ start = '/app/', assets = '/app/assets/i.js', sw = '/app/sw.js' } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-'));
  fs.mkdirSync(path.join(d, 'assets'));
  fs.writeFileSync(path.join(d, 'index.html'), `<link rel="manifest" href="/app/manifest.webmanifest"><script type="module" src="${assets}"></script>`);
  fs.writeFileSync(path.join(d, 'manifest.webmanifest'), JSON.stringify({ start_url: start, scope: './', icons: [{ src: 'icon-192.png' }] }));
  fs.writeFileSync(path.join(d, 'assets', 'i.js'), `navigator.serviceWorker.register("${sw}",{scope:"/app/"})`);
  return d;
}

test('correct build passes', () => {
  assert.deepEqual(checkDist(makeDist(), '/app/'), []);
});

test('root-built assets, start_url and service worker are reported', () => {
  const p = checkDist(makeDist({ start: '/', assets: '/assets/i.js', sw: '/sw.js' }), '/app/');
  assert.equal(p.length, 3);
  assert.ok(p.some((x) => x.includes('start_url')));
  assert.ok(p.some((x) => x.includes('service worker')));
});
