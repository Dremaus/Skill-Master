#!/usr/bin/env node
// Classifies an IP address as public or blocked (with a reason) for SSRF
// guards. Handles IPv4, IPv6, IPv4-mapped IPv6 (::ffff:a.b.c.d), NAT64
// (64:ff9b::/96) and rejects non-canonical IPv4 spellings (decimal, octal, hex)
// that some resolvers/clients accept. Usage: node ip-guard.mjs <ip>...
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const V4_BLOCKS = [
  ['0.0.0.0/8', 'this-network'], ['10.0.0.0/8', 'private'], ['100.64.0.0/10', 'carrier-grade NAT'],
  ['127.0.0.0/8', 'loopback'], ['169.254.0.0/16', 'link-local / cloud metadata'], ['172.16.0.0/12', 'private'],
  ['192.0.0.0/24', 'IETF protocol assignments'], ['192.0.2.0/24', 'documentation'], ['192.88.99.0/24', '6to4 relay'],
  ['192.168.0.0/16', 'private'], ['198.18.0.0/15', 'benchmarking'], ['198.51.100.0/24', 'documentation'],
  ['203.0.113.0/24', 'documentation'], ['224.0.0.0/4', 'multicast'], ['240.0.0.0/4', 'reserved / broadcast']
].map(([cidr, reason]) => { const [base, bits] = cidr.split('/'); return [base, Number(bits), reason]; });

const v4num = (s) => s.split('.').reduce((a, o) => a * 256 + Number(o), 0);

function classifyV4(ip) {
  const n = v4num(ip);
  for (const [base, bits, reason] of V4_BLOCKS) {
    const size = 2 ** (32 - bits);
    if (Math.floor(n / size) * size === v4num(base)) return { blocked: true, reason };
  }
  return { blocked: false, reason: 'public' };
}

export function expandV6(ip) {
  let s = ip.toLowerCase().replace(/%.*$/, '');
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (v4) {
    const o = v4[1].split('.').map(Number);
    s = s.slice(0, -v4[1].length) + `${((o[0] << 8) | o[1]).toString(16)}:${((o[2] << 8) | o[3]).toString(16)}`;
  }
  const [head, tail] = s.split('::');
  const h = head ? head.split(':') : [];
  const t = tail !== undefined ? (tail ? tail.split(':') : []) : [];
  const fill = s.includes('::') ? Array(8 - h.length - t.length).fill('0') : [];
  return [...h, ...fill, ...t].map((x) => parseInt(x, 16));
}

export function classify(input) {
  const ip = String(input).trim().replace(/^\[|\]$/g, '');
  const kind = net.isIP(ip);
  if (kind === 4) return { ip, version: 4, ...classifyV4(ip) };
  if (kind === 6) {
    const w = expandV6(ip);
    const v4From = (a, b) => `${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`;
    if (w.slice(0, 5).every((x) => x === 0) && w[5] === 0xffff) { const r = classifyV4(v4From(w[6], w[7])); return { ip, version: 6, blocked: r.blocked, reason: `IPv4-mapped: ${r.reason}` }; }
    if (w[0] === 0x64 && w[1] === 0xff9b && w.slice(2, 6).every((x) => x === 0)) { const r = classifyV4(v4From(w[6], w[7])); return { ip, version: 6, blocked: r.blocked, reason: `NAT64: ${r.reason}` }; }
    if (w.every((x) => x === 0)) return { ip, version: 6, blocked: true, reason: 'unspecified' };
    if (w.slice(0, 7).every((x) => x === 0) && w[7] === 1) return { ip, version: 6, blocked: true, reason: 'loopback' };
    if ((w[0] & 0xfe00) === 0xfc00) return { ip, version: 6, blocked: true, reason: 'unique local' };
    if ((w[0] & 0xffc0) === 0xfe80) return { ip, version: 6, blocked: true, reason: 'link-local' };
    if ((w[0] & 0xff00) === 0xff00) return { ip, version: 6, blocked: true, reason: 'multicast' };
    if (w[0] === 0x2001 && w[1] === 0x0db8) return { ip, version: 6, blocked: true, reason: 'documentation' };
    if (w[0] === 0x2002) return { ip, version: 6, blocked: true, reason: '6to4 (embeds IPv4)' };
    return { ip, version: 6, blocked: false, reason: 'public' };
  }
  if (/^(0x[0-9a-f]+|\d+)(\.(0x[0-9a-f]+|\d+)){0,3}$/i.test(ip)) return { ip, version: 0, blocked: true, reason: 'non-canonical IPv4 notation' };
  return { ip, version: 0, blocked: true, reason: 'not an IP address (resolve first, then check every address)' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (!args.length) { console.error('usage: ip-guard.mjs <ip>...'); process.exit(2); }
  let blocked = 0;
  for (const a of args) { const r = classify(a); if (r.blocked) blocked += 1; console.log(`${r.blocked ? 'BLOCK' : 'allow'} ${a}  (${r.reason})`); }
  process.exit(blocked ? 1 : 0);
}
