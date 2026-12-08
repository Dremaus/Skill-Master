#!/usr/bin/env node
// Builds a restricted authorized_keys line for a device that may only open
// reverse port forwards on the given relay ports (no shell, no agent, no PTY).
// Usage: node authorized-keys-line.mjs --key "<ssh-ed25519 AAAA... comment>" --ports 40101,40102 [--comment unit-a]
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KEY_TYPES = ['ssh-ed25519', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384', 'ecdsa-sha2-nistp521', 'ssh-rsa', 'sk-ssh-ed25519@openssh.com'];

export function parseKey(text) {
  const parts = String(text).trim().split(/\s+/);
  const i = parts.findIndex((p) => KEY_TYPES.includes(p));
  if (i < 0) throw new Error('no supported public key type found (is this a private key?)');
  const [type, body] = [parts[i], parts[i + 1]];
  if (!body || !/^[A-Za-z0-9+/]+={0,2}$/.test(body)) throw new Error('public key body is not base64');
  if (i > 0) throw new Error('key already has options; pass the bare public key');
  return { type, body };
}

export function buildLine({ key, ports, comment = '' }) {
  const { type, body } = parseKey(key);
  const list = (Array.isArray(ports) ? ports : String(ports).split(',')).map((p) => Number(String(p).trim()));
  if (!list.length || list.some((p) => !Number.isInteger(p) || p < 1024 || p > 65535)) throw new Error('ports must be unprivileged integers 1024..65535');
  if (new Set(list).size !== list.length) throw new Error('duplicate port');
  if (/[\s"]/.test(comment)) throw new Error('comment must not contain spaces or quotes');
  const opts = ['restrict', 'port-forwarding', ...list.map((p) => `permitlisten="localhost:${p}"`), 'command="/bin/false"'];
  return `${opts.join(',')} ${type} ${body}${comment ? ` ${comment}` : ''}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  const get = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
  try {
    if (!get('--key') || !get('--ports')) throw new Error('usage: authorized-keys-line.mjs --key "<pubkey>" --ports 40101,40102 [--comment name]');
    console.log(buildLine({ key: get('--key'), ports: get('--ports'), comment: get('--comment') ?? '' }));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
