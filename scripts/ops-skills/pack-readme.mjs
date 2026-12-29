#!/usr/bin/env node
// Generates skills/dremaus-ops/README.md (the pack catalog) from each skill's
// SKILL.md frontmatter, scripts/ folder and evals/results.json.
// Usage: node scripts/ops-skills/pack-readme.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseSkillDocument } from '../../lib/frontmatter.mjs';
import { OPS_ROOT, listOpsSkills, readText, toPosix } from './lib.mjs';

const DOMAIN_TITLES = {
  'home-server': 'Home server and self-hosting',
  'edge-proxy': 'Edge, Cloudflare and reverse proxy',
  'git-ci': 'Git, pull requests and CI',
  'agent-orchestration': 'Agent orchestration and session hygiene',
  'windows-dev': 'Windows development pitfalls',
  'web-apps': 'Web apps and websites',
  'reports-data': 'Reports, documents and data analysis',
  'edge-iot': 'Edge devices and IoT telemetry',
  debugging: 'Debugging method',
  'security-privacy': 'Security and privacy',
  'llm-apps': 'LLM apps: routing, tools and evaluation'
};

function summary(description) {
  const cut = description.split(/\s+Use (?:it )?when\b/i)[0].trim();
  return cut.length > 160 ? `${cut.slice(0, 157).trimEnd()}...` : cut;
}

function evalCell(dir) {
  const file = path.join(dir, 'evals', 'results.json');
  if (!fs.existsSync(file)) return 'not run';
  const r = JSON.parse(readText(file));
  const routing = `${r.routing.passed}/${r.routing.total}`;
  const tasks = `${r.tasks.passed}/${r.tasks.total}`;
  return `routing ${routing}, task ${tasks}`;
}

export function collect() {
  return listOpsSkills(OPS_ROOT).map((dir) => {
    const { data } = parseSkillDocument(readText(path.join(dir, 'SKILL.md')), { folderName: path.basename(dir) });
    const scriptsDir = path.join(dir, 'scripts');
    const scripts = fs.existsSync(scriptsDir) ? fs.readdirSync(scriptsDir).filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs')) : [];
    return {
      dir,
      rel: toPosix(path.relative(OPS_ROOT, dir)),
      domain: toPosix(path.relative(OPS_ROOT, dir)).split('/')[0],
      name: data.name,
      summary: summary(String(data.description ?? '')),
      scripts,
      evals: evalCell(dir)
    };
  });
}

export function render(skills) {
  const domains = [...new Set(skills.map((s) => s.domain))].sort((a, b) => Object.keys(DOMAIN_TITLES).indexOf(a) - Object.keys(DOMAIN_TITLES).indexOf(b));
  const withScripts = skills.filter((s) => s.scripts.length).length;
  const lines = [
    '# Dremaus ops skills',
    '',
    `${skills.length} skills distilled from real Claude Code working sessions (home server,`,
    'Cloudflare edge, git/CI, agent orchestration, Windows, web apps, reports, edge IoT,',
    'debugging and privacy). Every example is generalised: no hosts, addresses, names or',
    'customer data from the original sessions.',
    '',
    '## How each skill is tested',
    '',
    '- **Lint** (`npm run ops:lint`): frontmatter, `name` equals folder, description of at most',
    '  1024 characters with a "Use when" trigger, required sections, resolving links, no',
    '  duplicate names anywhere in the repository, and a valid `evals/evals.json`.',
    `- **Script tests** (\`npm run ops:test\`): ${withScripts} skills ship Node helper scripts without`,
    '  dependencies; each script has a `node:test` file that runs on Linux and Windows in CI.',
    '- **Evals**: `evals/evals.json` holds prompts that should and should not trigger the skill',
    '  and at least one task with a pass checklist. `evals/results.json` stores the last run:',
    '  routing (a model picked skills from this pack plus distractor skills by description',
    '  only) and task runs (a model given only the SKILL.md did the task, a separate grader',
    '  checked the checklist). See [docs/OPS-SKILLS.md](../../docs/OPS-SKILLS.md).',
    '- **Privacy scan** (`npm run ops:privacy`) and gitleaks run in CI on every pull request.',
    '',
    '## Skills',
    ''
  ];
  for (const d of domains) {
    const list = skills.filter((s) => s.domain === d);
    lines.push(`### ${DOMAIN_TITLES[d] ?? d} (${list.length})`, '', '| Skill | What it does | Scripts | Evals |', '| --- | --- | --- | --- |');
    for (const s of list) {
      lines.push(`| [${s.name}](${s.rel}/SKILL.md) | ${s.summary.replace(/\|/g, '\\|')} | ${s.scripts.length ? s.scripts.map((f) => `\`${f}\``).join(', ') : '-'} | ${s.evals} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const out = path.join(OPS_ROOT, 'README.md');
  const text = render(collect());
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(out) ? readText(out) : '';
    if (current !== text) {
      console.error('skills/dremaus-ops/README.md is out of date: run node scripts/ops-skills/pack-readme.mjs');
      process.exit(1);
    }
    console.log('pack README up to date');
  } else {
    fs.writeFileSync(out, text);
    console.log(`wrote ${toPosix(path.relative(process.cwd(), out))}`);
  }
}
