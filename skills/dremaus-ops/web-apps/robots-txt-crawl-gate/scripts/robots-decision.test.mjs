import test from 'node:test';
import assert from 'node:assert/strict';
import { decide } from './robots-decision.mjs';

const robots = `User-agent: *
Disallow: /private/
Allow: /private/public-page
Disallow: /*.pdf$

User-agent: ExampleBot
User-agent: OtherBot
Disallow: /
Allow: /blog/
`;

test('status handling per RFC 9309', () => {
  assert.equal(decide(404, '', 'AnyBot', '/x').allowed, true);
  assert.equal(decide(503, '', 'AnyBot', '/x').allowed, false);
  assert.equal(decide(null, '', 'AnyBot', '/x').allowed, false);
  assert.equal(decide(503, '', 'AnyBot', '/robots.txt').allowed, true);
});

test('longest match and wildcard rules', () => {
  assert.equal(decide(200, robots, 'AnyBot/1.0', '/private/a').allowed, false);
  assert.equal(decide(200, robots, 'AnyBot/1.0', '/private/public-page').allowed, true);
  assert.equal(decide(200, robots, 'AnyBot/1.0', '/docs/file.pdf').allowed, false);
  assert.equal(decide(200, robots, 'AnyBot/1.0', '/docs/file.pdf?x=1').allowed, true);
});

test('specific group replaces the star group; Allow wins ties', () => {
  assert.equal(decide(200, robots, 'ExampleBot/2.1 (+https://example.com)', '/blog/post').allowed, true);
  assert.equal(decide(200, robots, 'otherbot', '/about').allowed, false);
  assert.equal(decide(200, 'User-agent: *\nDisallow: /a\nAllow: /a\n', 'x', '/a').allowed, true);
});
