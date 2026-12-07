import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { check } from './perimeter-check.mjs';

test('classifies blocked, redirect, spa fallback and real content', async () => {
  const shell = '<!doctype html><div id="app"></div>';
  const server = http.createServer((req, res) => {
    if (req.url === '/.git/config') { res.statusCode = 403; return res.end(); }
    if (req.url === '/admin') { res.statusCode = 302; res.setHeader('location', '/login'); return res.end(); }
    if (req.url === '/api/users') { res.setHeader('content-type', 'application/json'); return res.end('[{"id":1}]'); }
    if (req.url === '/boom') { res.statusCode = 500; return res.end(); }
    res.setHeader('content-type', 'text/html');
    res.end(shell);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await check(base, ['/.env', '/.git/config', '/admin', '/api/users', '/boom']);
  server.close();
  assert.deepEqual(res.map((r) => r.class), ['spa-fallback', 'blocked', 'redirect', 'CONTENT', 'error']);
  assert.equal(res[2].location, '/login');
});
