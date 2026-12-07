#!/usr/bin/env node
// Lists commits in a range whose author/committer e-mail (or Co-authored-by
// trailer e-mail) is not a GitHub noreply address.
// Usage: node check-commit-emails.mjs <range> [--repo <dir>] [--allow a@x,b@y]
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function isNoreply(email, allow = []) {
  const e = String(email).trim().toLowerCase();
  return /@users\.noreply\.github\.com$/.test(e) || e === 'noreply@github.com' || allow.includes(e);
}

export function parseLog(out) {
  return out.split('\x1e').map((r) => r.trim()).filter(Boolean).map((rec) => {
    const [sha, author, committer, ...body] = rec.split('\x1f');
    const trailers = [...body.join('\n').matchAll(/^co-authored-by:.*<([^>]+)>/gim)].map((m) => m[1]);
    return { sha, emails: [author, committer, ...trailers] };
  });
}

export function check(range, { repo = process.cwd(), allow = [] } = {}) {
  const out = execFileSync('git', ['log', '--format=%H%x1f%ae%x1f%ce%x1f%B%x1e', range], { cwd: repo, encoding: 'utf8' });
  const bad = [];
  for (const c of parseLog(out)) {
    const wrong = c.emails.filter((e) => !isNoreply(e, allow));
    if (wrong.length) bad.push({ sha: c.sha, wrong });
  }
  return bad;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const range = args[0];
  if (!range) { console.error('usage: check-commit-emails.mjs <range> [--repo dir] [--allow a,b]'); process.exit(2); }
  const ri = args.indexOf('--repo');
  const ai = args.indexOf('--allow');
  const bad = check(range, {
    repo: ri >= 0 ? args[ri + 1] : process.cwd(),
    allow: ai >= 0 ? args[ai + 1].toLowerCase().split(',') : []
  });
  // Print only a masked form so the check itself does not republish addresses.
  for (const b of bad) console.log(`${b.sha.slice(0, 10)}: ${b.wrong.map((e) => e.replace(/^(.).*(@.*)$/, '$1***$2')).join(', ')}`);
  console.log(bad.length ? `${bad.length} commit(s) with non-noreply e-mail` : 'all commit e-mails are noreply');
  process.exit(bad.length ? 1 : 0);
}
