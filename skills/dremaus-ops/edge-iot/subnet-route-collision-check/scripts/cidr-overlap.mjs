#!/usr/bin/env node
// Prints every overlapping pair among IPv4 CIDRs / bare IPs (bare = /32).
// Usage: node cidr-overlap.mjs <cidr|ip> <cidr|ip> ...   exit 1 if any overlap.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function parseCidr(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(String(s).trim());
  if (!m) throw new Error(`not an IPv4 CIDR: ${s}`);
  const octets = m.slice(1, 5).map(Number);
  if (octets.some((o) => o > 255)) throw new Error(`octet out of range: ${s}`);
  const bits = m[5] === undefined ? 32 : Number(m[5]);
  if (bits > 32) throw new Error(`prefix out of range: ${s}`);
  const ip = octets.reduce((a, o) => a * 256 + o, 0);
  const size = 2 ** (32 - bits);
  const start = Math.floor(ip / size) * size;
  return { input: s, start, end: start + size - 1, bits, hostBitsSet: ip !== start };
}

export function overlaps(list) {
  const nets = list.map(parseCidr);
  const pairs = [];
  for (let i = 0; i < nets.length; i += 1) {
    for (let j = i + 1; j < nets.length; j += 1) {
      const [a, b] = [nets[i], nets[j]];
      if (a.start <= b.end && b.start <= a.end) {
        const relation = a.start === b.start && a.end === b.end ? 'identical' : (a.start <= b.start && a.end >= b.end ? `${a.input} contains ${b.input}` : (b.start <= a.start && b.end >= a.end ? `${b.input} contains ${a.input}` : 'partial'));
        pairs.push({ a: a.input, b: b.input, relation });
      }
    }
  }
  return { pairs, warnings: nets.filter((n) => n.hostBitsSet && n.bits < 32).map((n) => `${n.input} has host bits set`) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.length < 2) { console.error('usage: cidr-overlap.mjs <cidr|ip> <cidr|ip> ...'); process.exit(2); }
  try {
    const { pairs, warnings } = overlaps(args);
    for (const w of warnings) console.log(`warning: ${w}`);
    for (const p of pairs) console.log(`OVERLAP ${p.a} <-> ${p.b} (${p.relation})`);
    console.log(pairs.length ? `${pairs.length} overlapping pair(s)` : 'no overlaps');
    process.exit(pairs.length ? 1 : 0);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
