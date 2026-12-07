import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { verify } from './verify-site.mjs';

test('asserts status, redirect location, body and headers', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/old') { res.statusCode = 301; res.setHeader('location', '/new'); return res.end(); }
    res.setHeader('x-frame-options', 'DENY');
    res.end('<title>Home</title>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await verify(base, [
    { path: '/', status: 200, contains: '<title>', notContains: 'Error', header: { 'x-frame-options': 'DENY' } },
    { path: '/old', status: 301, location: '/new' },
    { path: '/', header: { 'content-security-policy': '' } }
  ], { retries: 0 });
  server.close();
  assert.deepEqual(res.map((r) => r.ok), [true, true, false]);
  assert.match(res[2].fails[0], /missing/);
});

test('connection errors are retried then reported', async () => {
  const server = http.createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  server.close();
  const res = await verify(`http://127.0.0.1:${port}`, [{ path: '/', status: 200 }], { retries: 1, delayMs: 10 });
  assert.equal(res[0].ok, false);
  assert.match(res[0].fails[0], /request failed/);
});
