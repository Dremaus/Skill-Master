import test from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from './conflict-scan.mjs';

test('detects conflict markers', () => {
  const f = scanText('a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> main\n', 'x.txt');
  assert.equal(f.length, 3);
});

test('detects unbalanced css braces but ignores braces in strings/comments', () => {
  assert.equal(scanText('.a{color:red}\n.b{margin:0\n', 'x.css').length, 1);
  assert.equal(scanText('.a{content:"}"}/* { */\n', 'x.css').length, 0);
  assert.equal(scanText('const s = `${a}`; // {\nfunction f(){ return "{"; }\n', 'x.ts').length, 0);
});

test('detects duplicate top-level declarations', () => {
  const f = scanText('export function base() {}\nfunction other() {}\nexport function base() {}\n', 'x.ts');
  assert.equal(f.length, 1);
  assert.match(f[0].problem, /duplicate declaration base/);
});
