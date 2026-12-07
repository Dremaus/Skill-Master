#!/usr/bin/env node
// Privacy and secret scan for the public dremaus-ops skills.
// Fails (exit 1) on secrets, tokens, IP addresses outside documentation
// ranges, e-mail addresses, personal Windows/Linux paths, MAC addresses,
// national ID numbers and phone numbers. An optional local deny-list
// (PRIVACY_DENYLIST=<file>, one term per line, never committed) adds
// project-specific words such as real host or client names.
//
// Usage: node scripts/ops-skills/privacy-scan.mjs [paths...] [--git-range A..B]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { REPO_ROOT, walk, toPosix } from './lib.mjs';

export const DEFAULT_PATHS = [
  'skills/dremaus-ops',
  'scripts/ops-skills',
  'tests/ops-skills-tooling.test.mjs',
  '.github/workflows/ops-skills.yml',
  'docs/OPS-SKILLS.md'
];

const TEXT_EXT = /\.(md|mjs|js|cjs|json|ya?ml|txt|sh|ps1|py|html|css|toml|csv)$/i;

// Documentation-only or generic network values that are safe to publish.
// Well-known public resolvers are generic examples, not private infrastructure.
const ALLOWED_IPS = new Set(['0.0.0.0', '127.0.0.1', '169.254.169.254', '255.255.255.255', '255.255.255.0', '1.1.1.1', '8.8.8.8', '9.9.9.9']);
const ALLOWED_CIDRS = new Set([
  '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '100.64.0.0/10',
  '127.0.0.0/8', '169.254.0.0/16', '0.0.0.0/0', '0.0.0.0/8', '224.0.0.0/4',
  // IANA special-purpose blocks (RFC 6890) - documentation, not private data
  '192.0.0.0/24', '192.0.2.0/24', '192.88.99.0/24', '198.18.0.0/15', '198.51.100.0/24',
  '203.0.113.0/24', '240.0.0.0/4'
]);
const DOC_RANGES = [/^192\.0\.2\.\d+$/, /^198\.51\.100\.\d+$/, /^203\.0\.113\.\d+$/];
const ALLOWED_EMAIL_DOMAIN = /(^|\.)((example\.(com|org|net))|example|invalid|test|localhost|users\.noreply\.github\.com)$/i;
const ALLOWED_EMAILS = new Set(['git@github.com', 'noreply@anthropic.com', 'noreply@github.com']);
// OpenSSH algorithm names look like e-mails (sk-ssh-ed25519@openssh.com).
const OPENSSH_ALGO = /^[a-z0-9-]+@openssh\.com$/;
const PLACEHOLDER = /(<[^>]+>|\$\{?[A-Za-z_]|\$env:|example|changeme|placeholder|redacted|xxxx|\*\*\*|dummy|fake|your[-_]?)/i;

export const RULES = [
  { id: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { id: 'github-token', re: /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})/g },
  { id: 'tailscale-key', re: /\btskey-[a-z]+-[A-Za-z0-9-]{8,}/g },
  { id: 'aws-key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'slack-token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/g },
  { id: 'google-key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'llm-api-key', re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}/g },
  { id: 'stripe-key', re: /\b[rs]k_live_[A-Za-z0-9]{16,}/g },
  { id: 'jwt-or-tunnel-token', re: /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}(\.[A-Za-z0-9_-]{10,})?|\beyJ[A-Za-z0-9+/=_-]{80,}/g },
  { id: 'ssh-public-key', re: /\bssh-(ed25519|rsa|dss) AAAA[0-9A-Za-z+/]{30,}/g },
  {
    id: 'secret-assignment',
    re: /\b(password|passwd|pwd|secret|token|api[_-]?key|auth[_-]?key)\b\s*[:=]\s*["']?([A-Za-z0-9/+_=.-]{12,})/gi,
    check: (m) => !PLACEHOLDER.test(m[0]) && /[0-9]/.test(m[2]) && /[A-Za-z]/.test(m[2])
  },
  {
    id: 'ip-address',
    re: /(?<![\w.~])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(\/\d{1,2})?(?![\w.]*\d)/g,
    check: (m) => {
      const octets = [m[1], m[2], m[3], m[4]].map(Number);
      if (octets.some((o) => o > 255)) return false;
      const ip = octets.join('.');
      if (m[5] && ALLOWED_CIDRS.has(ip + m[5])) return false;
      if (ALLOWED_IPS.has(ip)) return false;
      if (DOC_RANGES.some((re) => re.test(ip))) return false;
      return true;
    }
  },
  {
    id: 'email',
    re: /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)\b/g,
    check: (m) => !ALLOWED_EMAILS.has(m[0].toLowerCase()) && !OPENSSH_ALGO.test(m[0].toLowerCase()) && !ALLOWED_EMAIL_DOMAIN.test(m[1]) && !/^[\w.-]+@\d/.test(m[0])
  },
  {
    id: 'personal-windows-path',
    re: /\b[A-Za-z]:[\\/]+Users[\\/]+([^\\/\s"'`<>]+)/gi,
    check: (m) => !/^(<[^>]*|%[^%]+%|\$\w+|Public|Default|runneradmin|user|USERNAME|you)$/i.test(m[1])
  },
  {
    id: 'personal-msys-path',
    re: /(?<![\w.])\/[a-z]\/Users\/([^/\s"'`<>]+)/g,
    check: (m) => !/^(<[^>]*|user|USERNAME|me|you)$/i.test(m[1])
  },
  {
    id: 'personal-home-path',
    re: /(?<![\w.])\/(?:home|Users)\/([A-Za-z0-9._-]+)/g,
    check: (m) => !/^(user|runner|ubuntu|deploy|app|node|admin|me|you|USERNAME|shared)$/i.test(m[1])
  },
  {
    id: 'mac-address',
    re: /\b([0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/gi,
    check: (m) => !/^(00[:-]){5}00$|^(aa[:-]bb[:-]cc[:-]dd[:-]ee[:-]ff|02[:-]00[:-]00[:-]00[:-]00[:-]0\d)$/i.test(m[0])
  },
  {
    id: 'pesel',
    re: /(?<!\d)\d{11}(?!\d)/g,
    check: (m) => peselValid(m[0])
  },
  { id: 'pl-phone', re: /(?<![\w+])\+48[ -]?\d{3}[ -]?\d{3}[ -]?\d{3}\b/g },
  { id: 'tailnet-host', re: /\b[a-z0-9-]+\.[a-z0-9-]+\.ts\.net\b/gi }
];

export function peselValid(digits) {
  if (!/^\d{11}$/.test(digits)) return false;
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  const sum = w.reduce((acc, weight, i) => acc + weight * Number(digits[i]), 0);
  const month = Number(digits.slice(2, 4)) % 20;
  if (month < 1 || month > 12) return false;
  return (10 - (sum % 10)) % 10 === Number(digits[10]);
}

export function loadDenylist(file) {
  if (!file || !fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
}

export function scanText(text, { denylist = [], file = '<text>' } = {}) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line))) {
        if (rule.check && !rule.check(m)) continue;
        findings.push({ file, line: index + 1, rule: rule.id, match: redact(m[0]) });
      }
    }
    const lower = line.toLowerCase();
    for (const term of denylist) {
      const t = term.toLowerCase();
      const at = lower.indexOf(t);
      if (at === -1) continue;
      const before = lower[at - 1] ?? ' ';
      const after = lower[at + t.length] ?? ' ';
      if (/[a-z0-9]/.test(before) || /[a-z0-9]/.test(after)) continue;
      findings.push({ file, line: index + 1, rule: 'denylist', match: redact(term) });
    }
  });
  return findings;
}

function redact(value) {
  if (value.length <= 8) return `${value.slice(0, 2)}***`;
  return `${value.slice(0, 4)}***${value.slice(-2)}`;
}

export function collectFiles(paths, root = REPO_ROOT) {
  const out = [];
  for (const p of paths) {
    const full = path.resolve(root, p);
    if (!fs.existsSync(full)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walk(full).filter((f) => TEXT_EXT.test(f)));
    else out.push(full);
  }
  return out;
}

export function scanGitRange(range, root = REPO_ROOT) {
  const findings = [];
  let log = '';
  try {
    log = execFileSync('git', ['log', '--format=%H %ae %ce', range], { cwd: root, encoding: 'utf8' });
  } catch (error) {
    return [{ file: 'git', line: 0, rule: 'git-range', match: `cannot read ${range}: ${error.message.split('\n')[0]}` }];
  }
  for (const line of log.split('\n').filter(Boolean)) {
    const [sha, author, committer] = line.split(' ');
    for (const email of [author, committer]) {
      if (!/@users\.noreply\.github\.com$/i.test(email) && email !== 'noreply@github.com') {
        findings.push({ file: `commit ${sha.slice(0, 8)}`, line: 0, rule: 'commit-email', match: redact(email) });
      }
    }
  }
  return findings;
}

function main() {
  const args = process.argv.slice(2);
  let range = null;
  const paths = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--git-range') range = args[++i];
    else paths.push(args[i]);
  }
  const denylist = loadDenylist(process.env.PRIVACY_DENYLIST);
  const files = collectFiles(paths.length ? paths : DEFAULT_PATHS);
  let findings = [];
  for (const file of files) {
    findings = findings.concat(scanText(fs.readFileSync(file, 'utf8'), { denylist, file: toPosix(path.relative(REPO_ROOT, file)) }));
  }
  if (range) findings = findings.concat(scanGitRange(range));
  if (findings.length) {
    for (const f of findings) console.error(`FAIL ${f.file}:${f.line} [${f.rule}] ${f.match}`);
    console.error(`\nprivacy-scan: ${findings.length} finding(s) in ${files.length} file(s)`);
    process.exit(1);
  }
  console.log(`privacy-scan: ${files.length} file(s) clean${denylist.length ? ` (deny-list: ${denylist.length} terms)` : ''}${range ? `, commits in ${range} use noreply e-mail` : ''}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
