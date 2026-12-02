import path from 'node:path';
import {
  commandExists,
  findRepoRoot,
  flagNumber,
  formatBytes,
  parseArgs,
  printJson,
  table,
  truncate
} from './util.mjs';
import {
  buildCatalog,
  loadCatalog,
  writeCatalog
} from './indexer.mjs';
import {
  loadSourceConfig,
  sourceStatuses,
  syncAll
} from './sources.mjs';
import {
  exportSkills,
  installSkills,
  installedSkills,
  uninstallSkills
} from './installer.mjs';
import { validateCatalog } from './validator.mjs';
import { listTargets } from './targets.mjs';
import { searchRegistry } from './registry.mjs';

function sourceList(catalog) {
  if (!catalog) return [];
  if (Array.isArray(catalog.sources)) return catalog.sources;
  return catalog.sources?.sources ?? [];
}

async function ensureCatalog(repoRoot, options = {}) {
  let catalog = await loadCatalog(repoRoot);
  if (catalog?.skills?.length) return catalog;
  options.logger?.('catalog missing or empty; indexing available sources...');
  const built = await buildCatalog(repoRoot, { logger: options.logger });
  await writeCatalog(repoRoot, built);
  catalog = await loadCatalog(repoRoot);
  return catalog;
}

function matchesQuery(skill, query) {
  const haystack = `${skill.id} ${skill.name} ${skill.description} ${skill.tags.join(' ')}`.toLowerCase();
  return haystack.includes(query);
}

function scoreSkill(skill, query) {
  const q = query.toLowerCase();
  const id = skill.id.toLowerCase();
  const name = skill.name.toLowerCase();
  let score = 0;
  if (id === q || name === q) score += 1000;
  if (id.startsWith(q) || name.startsWith(q)) score += 500;
  if (new RegExp(`(^|[\\s/_-])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(`${name} ${skill.tags.join(' ')}`)) score += 200;
  if (id.includes(q) || name.includes(q)) score += 100;
  if (skill.tags.some((tag) => tag.toLowerCase() === q)) score += 80;
  if (skill.description.toLowerCase().includes(q)) score += 20;
  return score;
}

function filterCatalog(catalog, flags) {
  let skills = catalog.skills;
  if (flags.source) skills = skills.filter((skill) => skill.source === flags.source);
  if (flags.tag) skills = skills.filter((skill) => skill.tags.includes(flags.tag));
  const search = flags.search ?? flags.q;
  if (search) {
    const query = String(search).toLowerCase();
    skills = skills
      .filter((skill) => matchesQuery(skill, query))
      .map((skill) => ({ skill, score: scoreSkill(skill, query) }))
      .sort((a, b) => b.score - a.score || a.skill.id.localeCompare(b.skill.id))
      .map((entry) => entry.skill);
  } else {
    skills = [...skills].sort((a, b) => a.id.localeCompare(b.id));
  }
  return skills;
}

function printSkills(skills, flags, total) {
  const limit = flags.limit === undefined ? 40 : flagNumber(flags, 'limit', 40);
  const shown = limit === 0 ? skills : skills.slice(0, limit);
  if (flags.json) {
    printJson(shown);
    return;
  }
  if (!skills.length) {
    console.log('No skills matched.');
    return;
  }
  console.log(table(shown, [
    { header: 'ID', value: (skill) => skill.id, max: 58 },
    { header: 'Source', value: (skill) => skill.source, max: 14 },
    { header: 'Name', value: (skill) => skill.name, max: 26 },
    { header: 'Description', value: (skill) => skill.description, max: 60 },
    { header: 'Tags', value: (skill) => skill.tags.slice(0, 4).join(','), max: 26 }
  ]));
  console.log('');
  console.log(`Showing ${shown.length} of ${skills.length} matched skill(s)${total && total !== skills.length ? ` (catalog total: ${total})` : ''}. Use --limit 0 for all.`);
}

async function commandList(repoRoot, flags, query) {
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const merged = { ...flags, search: flags.search ?? query };
  const skills = filterCatalog(catalog, merged);
  printSkills(skills, flags, catalog.stats?.totalSkills);
}

async function commandInfo(repoRoot, flags, selectors) {
  if (!selectors.length) throw new Error('Usage: skill-master info <skill-id-or-name>');
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const { resolveSelectors } = await import('./installer.mjs');
  const skills = resolveSelectors(catalog, selectors);
  if (flags.json) {
    printJson(skills);
    return;
  }
  for (const skill of skills) {
    console.log(`${skill.id}`);
    console.log(`  name:        ${skill.name}`);
    console.log(`  install as:  ${skill.installName}`);
    console.log(`  source:      ${skill.source} (${skill.sourceName})`);
    console.log(`  license:     ${skill.license}`);
    console.log(`  description: ${skill.description}`);
    console.log(`  tags:        ${skill.tags.join(', ') || '-'}`);
    console.log(`  path:        ${skill.sourceRoot}/${skill.path === '.' ? '' : skill.path}`);
    console.log(`  files:       ${skill.fileCount} (${formatBytes(skill.sizeBytes)})`);
    console.log(`  scripts:     ${skill.hasScripts ? 'yes' : 'no'}`);
    console.log(`  install:     node bin/skills.mjs install ${skill.id} --target claude`);
    console.log('');
  }
}

async function commandInstall(repoRoot, flags, selectors) {
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const summary = await installSkills({
    repoRoot,
    catalog,
    selectors,
    target: flags.target ?? 'claude',
    project: Boolean(flags.project),
    link: Boolean(flags.link),
    force: Boolean(flags.force),
    dryRun: Boolean(flags['dry-run']),
    noFetch: flags.fetch === false || Boolean(flags['no-fetch']),
    all: Boolean(flags.all),
    source: flags.source,
    tag: flags.tag,
    limit: flagNumber(flags, 'limit', undefined),
    logger: flags.json ? (message) => console.error(message) : console.log
  });
  if (flags.json) printJson(summary);
  else {
    console.log('');
    for (const entry of summary) {
      console.log(`${entry.target.name} (${entry.target.root}): ${entry.installed} installed, ${entry.skipped} skipped${entry.dryRun ? `, ${entry.total} planned` : ''}`);
    }
  }
}

async function commandExport(repoRoot, flags, selectors) {
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const outDir = path.resolve(flags.out ?? path.join(repoRoot, 'dist', 'skills'));
  const summary = await exportSkills({
    repoRoot,
    catalog,
    outDir,
    selectors,
    source: flags.source,
    tag: flags.tag,
    all: flags.all !== false,
    limit: flagNumber(flags, 'limit', undefined),
    link: Boolean(flags.link),
    force: Boolean(flags.force),
    dryRun: Boolean(flags['dry-run']),
    noFetch: flags.fetch === false || Boolean(flags['no-fetch']),
    logger: flags.json ? (message) => console.error(message) : console.log
  });
  if (flags.json) printJson(summary);
  else console.log(`exported ${summary.exported} of ${summary.total} skill(s) to ${summary.outDir}${summary.dryRun ? ' (dry run)' : ''}`);
}

async function commandUninstall(repoRoot, flags, selectors) {
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const summary = await uninstallSkills({
    repoRoot,
    catalog,
    selectors,
    target: flags.target ?? 'claude',
    project: Boolean(flags.project),
    all: Boolean(flags.all),
    source: flags.source,
    dryRun: Boolean(flags['dry-run']),
    logger: flags.json ? (message) => console.error(message) : console.log
  });
  if (flags.json) printJson(summary);
}

async function commandSync(repoRoot, flags) {
  const result = await syncAll(repoRoot, {
    only: flags.source,
    locked: Boolean(flags.locked),
    refresh: Boolean(flags.refresh),
    dryRun: Boolean(flags['dry-run']),
    logger: flags.json ? (message) => console.error(message) : console.log
  });
  if (flags.json) {
    printJson(result);
    return;
  }
  const failed = result.results.filter((entry) => entry.error);
  const synced = result.results.filter((entry) => entry.commit);
  console.log('');
  console.log(`synced ${synced.length} source(s); failed ${failed.length}; vendored/skipped ${result.results.length - synced.length - failed.length}`);
  for (const entry of failed) console.error(`  FAIL ${entry.id}: ${entry.error}`);
}

async function commandIndex(repoRoot, flags) {
  const catalog = await buildCatalog(repoRoot, {
    logger: flags.json ? (message) => console.error(message) : console.log
  });
  await writeCatalog(repoRoot, catalog);
  if (flags.json) printJson(catalog.stats);
  else {
    console.log('');
    console.log(`indexed ${catalog.stats.totalSkills} skills from ${catalog.stats.activeSources} active source(s)`);
    console.log(`vendored ${catalog.stats.vendoredSkills}, remote ${catalog.stats.remoteSkills}, warnings ${catalog.warnings.length}`);
    for (const source of catalog.stats.bySource) {
      console.log(`  ${String(source.count).padStart(4)}  ${source.id} (${source.license})${source.vendored ? ' [vendored]' : ''}`);
    }
    if (catalog.missingSources.length) {
      console.log('');
      console.log(`not synced: ${catalog.missingSources.map((source) => source.id).join(', ')}`);
      console.log('run npm run sync to fetch them');
    }
  }
}

async function commandValidate(repoRoot, flags) {
  const result = await validateCatalog(repoRoot, { strict: Boolean(flags.strict) });
  if (flags.json) {
    printJson(result);
  } else {
    console.log(`checked ${result.checked} skills`);
    for (const error of result.errors) console.error(`ERROR ${error}`);
    const shownWarnings = flags.verbose ? result.warnings : result.warnings.slice(0, 20);
    for (const warning of shownWarnings) console.warn(`WARN  ${warning}`);
    if (result.warnings.length > shownWarnings.length) {
      console.warn(`... and ${result.warnings.length - shownWarnings.length} more warning(s); use --verbose to see all`);
    }
    console.log(`${result.errors.length} error(s), ${result.warnings.length} warning(s)`);
  }
  if (result.errors.length) process.exitCode = 1;
}

async function commandStats(repoRoot, flags) {
  const catalog = await ensureCatalog(repoRoot, { logger: (message) => console.error(message) });
  const stats = catalog.stats;
  if (flags.json) {
    printJson(stats);
    return;
  }
  console.log(`Skill Master: ${stats.totalSkills} skills from ${stats.activeSources} active sources`);
  console.log(`vendored: ${stats.vendoredSkills} | remote: ${stats.remoteSkills} | with scripts: ${stats.withScripts} | with references: ${stats.withReferences}`);
  console.log(`on-disk size of indexed skills: ${formatBytes(stats.totalBytes)}`);
  console.log(`catalog generated: ${stats.generatedAt}`);
  console.log('');
  console.log('Sources');
  console.log(table(stats.bySource, [
    { header: 'Source', value: (source) => source.id, max: 24 },
    { header: 'Skills', value: (source) => source.count, max: 8 },
    { header: 'License', value: (source) => source.license, max: 16 },
    { header: 'Mode', value: (source) => source.vendored ? 'vendored' : 'fetch', max: 10 }
  ]));
  if (stats.topTags?.length) {
    console.log('');
    console.log(`Top tags: ${stats.topTags.slice(0, 20).map((tag) => `${tag.tag}(${tag.count})`).join(', ')}`);
  }
  if (stats.missingSources?.length) {
    console.log('');
    console.log(`Not synced: ${stats.missingSources.map((source) => source.id).join(', ')}`);
  }
}

async function commandTargets(flags) {
  const rows = listTargets();
  if (flags.json) {
    printJson(rows);
    return;
  }
  console.log(table(rows, [
    { header: 'Target', value: (target) => target.id, max: 12 },
    { header: 'Name', value: (target) => target.name, max: 26 },
    { header: 'Global root', value: (target) => target.global, max: 38 },
    { header: 'Project root', value: (target) => target.project, max: 26 }
  ]));
}

async function commandInstalled(repoRoot, flags) {
  const rows = await installedSkills(flags.target ?? 'claude', Boolean(flags.project));
  if (flags.json) {
    printJson(rows);
    return;
  }
  for (const row of rows) {
    console.log(`${row.target.name} (${row.target.root})`);
    if (!row.skills.length) {
      console.log('  (none)');
    } else {
      for (const skill of row.skills) console.log(`  ${skill.id} -> ${skill.path} [${skill.mode}]`);
    }
    console.log('');
  }
}

async function commandRegistry(repoRoot, flags, queryParts) {
  const query = queryParts.join(' ').trim();
  if (!query) throw new Error('Usage: skill-master registry <query> [--limit 20]');
  const result = await searchRegistry(repoRoot, query, { refresh: Boolean(flags.refresh) });
  const limit = flagNumber(flags, 'limit', 20);
  const rows = result.skills.slice(0, limit);
  if (flags.json) {
    printJson({ ...result, shown: rows });
    return;
  }
  console.log(`skills.sh: ${result.total} result(s) for "${result.query}"${result.cached ? ' (cached)' : ''}`);
  console.log('');
  rows.forEach((skill, index) => {
    console.log(`${String(index + 1).padStart(2)}. ${skill.id}${skill.isOfficial ? '  [official]' : ''}`);
    console.log(`    installs: ${skill.installs.toLocaleString('en-US')}`);
    console.log(`    ${skill.installCommand}`);
  });
  console.log('');
  console.log('Install with the official skills CLI, or copy the source repository into this catalog.');
}

async function commandDoctor(repoRoot, flags) {
  const checks = [];
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  checks.push({ level: nodeMajor >= 20 ? 'PASS' : 'FAIL', name: 'Node.js >= 20', detail: process.version });
  checks.push({ level: commandExists('git') ? 'PASS' : 'FAIL', name: 'git available', detail: 'required for remote sources' });

  let config = null;
  try {
    config = await loadSourceConfig(repoRoot);
    checks.push({ level: 'PASS', name: 'sources.json', detail: `${config.sources.length} sources` });
  } catch (error) {
    checks.push({ level: 'FAIL', name: 'sources.json', detail: error.message });
  }

  let catalog = null;
  try {
    catalog = await loadCatalog(repoRoot);
    checks.push({
      level: catalog?.skills?.length ? 'PASS' : 'WARN',
      name: 'catalog',
      detail: catalog?.skills?.length ? `${catalog.skills.length} skills` : 'missing; run npm run index'
    });
  } catch (error) {
    checks.push({ level: 'FAIL', name: 'catalog', detail: error.message });
  }

  if (config) {
    const statuses = await sourceStatuses(repoRoot);
    const missing = statuses.filter((source) => source.active && !source.available && !source.vendored);
    checks.push({
      level: missing.length ? 'WARN' : 'PASS',
      name: 'remote sources',
      detail: missing.length ? `${missing.length} not synced (${missing.map((source) => source.id).join(', ')})` : 'all available'
    });
    const vendored = statuses.filter((source) => source.vendored);
    const missingVendored = vendored.filter((source) => !source.available);
    checks.push({
      level: missingVendored.length ? 'FAIL' : 'PASS',
      name: 'vendored sources',
      detail: missingVendored.length ? missingVendored.map((source) => source.id).join(', ') : `${vendored.length} present`
    });
  }

  if (catalog?.stats) {
    checks.push({
      level: catalog.stats.warningCount ? 'INFO' : 'PASS',
      name: 'frontmatter notes',
      detail: String(catalog.stats.warningCount ?? 0)
    });
  }

  for (const target of listTargets()) {
    checks.push({
      level: 'INFO',
      name: `target ${target.id}`,
      detail: `${target.global} | ${target.project}`
    });
  }

  if (flags.json) {
    printJson(checks);
  } else {
    for (const check of checks) console.log(`${check.level.padEnd(4)} ${check.name}: ${check.detail}`);
  }
  if (checks.some((check) => check.level === 'FAIL')) process.exitCode = 1;
}

function help() {
  console.log(`Skill Master - one catalog and installer for 2,000+ agent skills

Usage: node bin/skills.mjs <command> [options]

Commands:
  list [query]                 List or filter catalog skills
  search <query>               Ranked catalog search
  info <id|name>               Show one skill
  install [id|name...]         Install skills into a harness root
  export [id|name...]          Copy selected skills into a browsable tree
  uninstall [id|name...]       Remove managed skills
  installed                    Show skills managed by this tool
  sync                         Fetch/update pinned upstream sources
  index                        Rebuild catalog/ from available sources
  validate                     Validate catalog and vendored frontmatter
  stats                        Catalog statistics
  targets                      Show supported harness roots
  registry <query>             Search the live skills.sh registry (9,900+)
  doctor                       Check the local setup
  help                         Show this help

Install options:
  --target <name>              claude, codex, opencode, cursor, gemini,
                               copilot, kiro, qwen, windsurf, agents, all
                               (default: claude)
  --project                    Install to the project root instead of global
  --link                       Symlink/junction instead of copying
  --force                      Replace unmanaged or conflicting directories
  --dry-run                    Show what would happen
  --no-fetch                   Never fetch a missing remote source
  --source <id>                Select every skill from one source
  --tag <tag>                  Select every skill with a tag
  --all                        Select the whole catalog
  --limit <n>                  Limit the selection
  --out <dir>                  Export destination (default: dist/skills)

Examples:
  node bin/skills.mjs list --source ecc --limit 20
  node bin/skills.mjs search pdf
  node bin/skills.mjs install pdf --target claude
  node bin/skills.mjs install --source unslop --target codex
  node bin/skills.mjs install reverse-engineer-anything --target opencode
  node bin/skills.mjs install --tag design --target all --dry-run
  node bin/skills.mjs export --out dist/skills
  node bin/skills.mjs sync --source nvidia
  node bin/skills.mjs registry "react performance"
`);
}

export async function main(argv = process.argv.slice(2)) {
  const { positionals, flags } = parseArgs(argv);
  const command = positionals.shift() ?? 'help';
  if (flags.help || command === 'help') {
    help();
    return;
  }
  const repoRoot = await findRepoRoot(flags.repo ? path.resolve(flags.repo) : process.cwd());
  if (flags.cwd) process.chdir(path.resolve(flags.cwd));

  switch (command) {
    case 'list':
      await commandList(repoRoot, flags, positionals.join(' '));
      break;
    case 'search':
      if (!positionals.length && !flags.search) throw new Error('Usage: skill-master search <query>');
      await commandList(repoRoot, flags, positionals.join(' '));
      break;
    case 'info':
      await commandInfo(repoRoot, flags, positionals);
      break;
    case 'install':
      await commandInstall(repoRoot, flags, positionals);
      break;
    case 'export':
      await commandExport(repoRoot, flags, positionals);
      break;
    case 'uninstall':
    case 'remove':
      await commandUninstall(repoRoot, flags, positionals);
      break;
    case 'installed':
    case 'ls-installed':
      await commandInstalled(repoRoot, flags);
      break;
    case 'sync':
      await commandSync(repoRoot, flags);
      break;
    case 'index':
    case 'build':
      await commandIndex(repoRoot, flags);
      break;
    case 'validate':
      await commandValidate(repoRoot, flags);
      break;
    case 'stats':
      await commandStats(repoRoot, flags);
      break;
    case 'targets':
      await commandTargets(flags);
      break;
    case 'registry':
    case 'hub':
      await commandRegistry(repoRoot, flags, positionals);
      break;
    case 'doctor':
      await commandDoctor(repoRoot, flags);
      break;
    default:
      help();
      throw new Error(`Unknown command: ${command}`);
  }
}

export function runCli() {
  main().catch((error) => {
    console.error(`error: ${error.message}`);
    if (process.env.SKILL_MASTER_DEBUG) console.error(error.stack);
    process.exitCode = 1;
  });
}
