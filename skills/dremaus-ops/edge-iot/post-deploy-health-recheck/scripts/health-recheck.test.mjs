import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { recheck } from './health-recheck.mjs';

test('a slow-starting service becomes healthy inside the settle window; a broken one does not', async () => {
  let hits = 0;
  const server = http.createServer((req, res) => {
    if (req.url === '/slow') { hits += 1; res.statusCode = hits >= 3 ? 200 : 503; }
    else res.statusCode = 500;
    res.end('x');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await recheck([`${base}/slow`, `${base}/broken`], { settleMs: 1500, intervalMs: 100, timeoutMs: 1000 });
  server.close();
  const slow = res.find((r) => r.url.endsWith('/slow'));
  const broken = res.find((r) => r.url.endsWith('/broken'));
  assert.notEqual(slow.healthyAfterMs, null);
  assert.equal(slow.attempts, 3);
  assert.equal(broken.healthyAfterMs, null);
  assert.equal(broken.last, 500);
});
