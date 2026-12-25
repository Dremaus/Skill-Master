import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  ensureDir,
  findSkillFiles,
  ignoreDirSet,
  nowIso,
  pathExists,
  readJson,
  readText,
  relativePosix,
  sha256,
  shortHash,
  slugify,
  truncate,
  walkFiles,
  writeJson
} from './util.mjs';
import {
  descriptionFromBody,
  parseSkillDocument
} from './frontmatter.mjs';
import {
  loadSourceConfig,
  sourceIsActive,
  sourceRoot
} from './sources.mjs';

const TAG_RULES = [
  ['pdf', /\bpdf\b/i],
  ['docx', /\bdocx?\b|word document/i],
  ['pptx', /\bpptx?\b|powerpoint|presentation/i],
  ['xlsx', /\bxlsx?\b|spreadsheet|excel/i],
  ['react', /\breact\b|next\.?js|jsx|tsx/i],
  ['vue', /\bvue\b|nuxt/i],
  ['svelte', /\bsvelte\b/i],
  ['angular', /\bangular\b/i],
  ['frontend', /\bfrontend\b|front-end|web ui|css|tailwind/i],
  ['design', /\bdesign\b|ui\/ux|typography|visual/i],
  ['accessibility', /\ba11y\b|accessibility|wcag/i],
  ['testing', /\btest(ing|s)?\b|playwright|pytest|vitest|jest/i],
  ['security', /\bsecurity\b|vulnerab|threat|pentest|audit/i],
  ['reverse-engineering', /reverse[- ]engineer|decompil|disassembl|binary analysis/i],
  ['python', /\bpython\b|pytest|pandas|numpy/i],
  ['typescript', /\btypescript\b|\bts\b/i],
  ['go', /\bgolang\b|\bgo\b/i],
  ['rust', /\brust\b|cargo/i],
  ['java', /\bjava\b|spring boot/i],
  ['kotlin', /\bkotlin\b|android/i],
  ['swift', /\bswift\b|swiftui|ios/i],
  ['mobile', /\bmobile\b|android|ios|react native|flutter/i],
  ['database', /\bdatabase\b|\bsql\b|postgres|mysql|sqlite|prisma/i],
  ['cloud', /\bcloud\b|aws|azure|gcp|cloudflare/i],
  ['kubernetes', /\bkubernetes\b|k8s|helm/i],
  ['docker', /\bdocker\b|container/i],
  ['devops', /\bdevops\b|ci\/cd|deployment|infrastructure/i],
  ['ml', /\bmachine learning\b|\bml\b|training|inference|model/i],
  ['llm', /\bllm\b|language model|prompt|agent/i],
  ['mcp', /\bmcp\b|model context protocol/i],
  ['browser', /\bbrowser\b|chrome|devtools|playwright/i],
  ['performance', /\bperformance\b|latency|optimi[sz]e|lcp/i],
  ['data', /\bdata\b|analytics|etl|pipeline/i],
  ['marketing', /\bmarketing\b|seo|growth|campaign/i],
  ['sales', /\bsales\b|crm|pipeline/i],
  ['legal', /\blegal\b|contract|compliance/i],
  ['finance', /\bfinance\b|accounting|billing|invoice/i],
  ['hr', /\bhuman resources\b|\bhr\b|recruit/i],
  ['writing', /\bwriting\b|copyedit|documentation|content/i],
  ['research', /\bresearch\b|analysis|investigat/i],
  ['product', /\bproduct\b|roadmap|prd/i],
  ['architecture', /\barchitecture\b|system design/i],
  ['gpu', /\bgpu\b|cuda|nvidia/i],
  ['orchestration', /\borchestrat|multi-agent|workflow/i]
];

function inferTags(name, description, relative) {
  const haystack = `${name} ${description} ${relative}`;
  return TAG_RULES.filter(([, pattern]) => pattern.test(haystack)).map(([tag]) => tag);
}

function pathPreference(relativeDir) {
  let score = 0;
  if (relativeDir.startsWith('skills/')) score += 100;
  if (!relativeDir.startsWith('plugins/') && !relativeDir.includes('/plugins/')) score += 40;
  if (!relativeDir.includes('partner-built')) score += 20;
  if (!relativeDir.includes('agent-plugin')) score += 10;
  score -= relativeDir.split('/').filter(Boolean).length;
  return score;
}

function cleanIdPath(relativeDir, fallbackName) {
  const segments = String(relativeDir ?? '')
    .split('/')
    .filter(Boolean)
    .filter((segment) => !['skills', '.github', '.agents', '.claude', 'agent-plugin', 'plugins', 'apps', 'addons'].includes(segment));
  const cleaned = slugify(segments.join('/'));
  return cleaned || slugify(fallbackName);
}

async function inspectSkillDir(dir) {
  const result = {
    sizeBytes: 0,
    fileCount: 0,
    hasScripts: false,
    hasReferences: false,
    hasAssets: false,
    hasExamples: false
  };
  const scriptExtensions = new Set(['.py', '.js', '.mjs', '.cjs', '.ts', '.sh', '.ps1', '.bat', '.cmd', '.rb', '.go', '.rs']);
  let files = [];
  try {
    files = await walkFiles(dir);
  } catch {
    return result;
  }
  for (const file of files) {
    try {
      const stat = await fsp.stat(file);
      result.sizeBytes += stat.size;
      result.fileCount += 1;
      const extension = path.extname(file).toLowerCase();
      if (scriptExtensions.has(extension)) result.hasScripts = true;
      const relative = path.relative(dir, file).replace(/\\/g, '/').toLowerCase();
      if (relative.includes('references/') || relative.includes('reference/')) result.hasReferences = true;
      if (relative.includes('assets/') || relative.includes('templates/')) result.hasAssets = true;
      if (relative.includes('examples/') || relative.includes('example/')) result.hasExamples = true;
    } catch {
      // Ignore files that disappear mid-scan.
    }
  }
  return result;
}

function matchesExclude(relative, patterns = []) {
  return patterns.some((pattern) => {
    try {
      return new RegExp(pattern, 'i').test(relative);
    } catch {
      return relative.toLowerCase().includes(String(pattern).toLowerCase());
    }
  });
}

function installPrefix(skill, sourceId) {
  const segments = skill.path
    .split('/')
    .filter(Boolean)
    .filter((segment) => !['skills', 'plugins', '.github', 'agent-plugin'].includes(segment));
  return slugify(segments[0] || sourceId);
}

function makeInstallNamesUnique(sourceSkills, sourceId, reserved = new Set(), prefixCollisions = false) {
  const groups = new Map();
  for (const skill of sourceSkills) {
    if (!groups.has(skill.installName)) groups.set(skill.installName, []);
    groups.get(skill.installName).push(skill);
  }

  for (const [name, group] of groups) {
    if (group.length < 2) continue;
    group.sort((a, b) => pathPreference(b.path) - pathPreference(a.path) || a.path.localeCompare(b.path));
    const used = new Set(sourceSkills
      .filter((skill) => !group.includes(skill))
      .map((skill) => skill.installName));
    used.add(group[0].installName);
    for (const skill of group.slice(1)) {
      const prefix = installPrefix(skill, sourceId) || sourceId;
      let candidate = slugify(`${prefix}-${name}`) || `${sourceId}-${name}`;
      let counter = 2;
      while (used.has(candidate)) {
        candidate = `${slugify(`${prefix}-${name}`)}-${counter}`;
        counter += 1;
      }
      skill.installName = candidate;
      used.add(candidate);
    }
  }

  if (prefixCollisions) {
    const used = new Set(reserved);
    for (const skill of [...sourceSkills].sort((a, b) => a.path.localeCompare(b.path))) {
      if (used.has(skill.installName)) {
        const base = slugify(`${sourceId}-${skill.installName}`) || `${sourceId}-skill`;
        let candidate = base;
        let counter = 2;
        while (used.has(candidate)) {
          candidate = `${base}-${counter}`;
          counter += 1;
        }
        skill.installName = candidate;
      }
      used.add(skill.installName);
    }
  }
}

function makeSourceSummary(source, stats) {
  return {
    id: source.id,
    name: source.name,
    description: source.description,
    homepage: source.homepage,
    repo: source.repo,
    ref: source.ref,
    license: source.license,
    licenseUrl: source.licenseUrl ?? null,
    tags: source.tags ?? [],
    vendored: Boolean(source.vendorPath),
    vendorPath: source.vendorPath ?? null,
    skillCount: stats.skillCount,
    sizeBytes: stats.sizeBytes,
    withScripts: stats.withScripts,
    status: source.status ?? 'active',
    enabled: source.enabled !== false
  };
}

export async function buildCatalog(repoRoot, options = {}) {
  const config = await loadSourceConfig(repoRoot);
  const logger = options.logger ?? (() => {});
  const skills = [];
  const warnings = [];
  const missingSources = [];
  const sourceRows = [];
  const usedIds = new Map();
  let duplicateSkills = 0;

  for (const source of config.sources) {
    if (!sourceIsActive(source)) {
      sourceRows.push(makeSourceSummary(source, {
        skillCount: 0,
        sizeBytes: 0,
        withScripts: 0
      }));
      continue;
    }
    const root = sourceRoot(repoRoot, source);
    if (!(await pathExists(root))) {
      missingSources.push({
        id: source.id,
        name: source.name,
        root: source.vendorPath ?? `.cache/sources/${source.id}`,
        vendored: Boolean(source.vendorPath)
      });
      logger(`missing ${source.id} (${source.vendorPath ?? 'run npm run sync'})`);
      continue;
    }

    const ignoreDirs = ignoreDirSet(source.excludeDirs ?? []);
    const files = await findSkillFiles(root, { ignoreDirs });
    const sourceHashes = new Map();

    for (const file of files) {
      const skillFile = relativePosix(root, file);
      const skillDir = path.dirname(file);
      const relativeDir = relativePosix(root, skillDir);
      if (matchesExclude(skillFile, source.excludePaths) || matchesExclude(relativeDir, source.excludePaths)) {
        continue;
      }

      const raw = await readText(file);
      const parsed = parseSkillDocument(raw, { folderName: path.basename(skillDir) });
      const declaredName = typeof parsed.data.name === 'string' ? parsed.data.name.trim() : '';
      const folderName = path.basename(skillDir);
      const displayName = declaredName || folderName;
      const installName = slugify(displayName) || slugify(folderName) || 'skill';
      const description = String(parsed.data.description ?? '').trim()
        || descriptionFromBody(parsed.body)
        || '';
      const baseId = cleanIdPath(relativeDir, displayName);
      let id = `${source.id}/${baseId}`;
      if (usedIds.has(id)) {
        const suffix = shortHash(`${source.id}:${skillFile}`, 6);
        id = `${source.id}/${baseId}--${suffix}`;
      }
      let counter = 2;
      while (usedIds.has(id)) {
        id = `${source.id}/${baseId}--${counter}`;
        counter += 1;
      }

      const hash = sha256(raw.replace(/\r\n/g, '\n'));
      const descriptionKey = sha256(`${displayName}\n${description}`).slice(0, 16);
      const dedupeKey = `${installName}:${descriptionKey}`;
      const duplicate = sourceHashes.get(dedupeKey);
      if (duplicate) {
        if (pathPreference(relativeDir) <= pathPreference(duplicate.path)) {
          duplicateSkills += 1;
          continue;
        }
        const previousIndex = skills.findIndex((entry) => entry.id === duplicate.id);
        if (previousIndex >= 0) skills.splice(previousIndex, 1);
        usedIds.delete(duplicate.id);
        sourceHashes.delete(dedupeKey);
        duplicateSkills += 1;
      }
      usedIds.set(id, true);

      const info = await inspectSkillDir(skillDir);

      const skillWarnings = [...parsed.errors, ...parsed.validation.warnings];
      if (skillWarnings.length) {
        warnings.push({
          id,
          file: skillFile,
          warnings: skillWarnings
        });
      }

      const tags = [...new Set([
        ...(source.tags ?? []),
        ...inferTags(displayName, description, relativeDir)
      ])].sort();

      const skill = {
        id,
        name: displayName,
        installName,
        description: truncate(description, 1200),
        source: source.id,
        sourceName: source.name,
        sourceRoot: source.vendorPath ?? `.cache/sources/${source.id}`,
        path: relativeDir || '.',
        skillFile,
        hash,
        license: source.license,
        version: parsed.data.version ?? parsed.data.metadata?.version ?? null,
        tags,
        ...info,
        frontmatter: {
          name: declaredName || null,
          description: description || null,
          compatibility: parsed.data.compatibility ?? null,
          allowedTools: parsed.data['allowed-tools'] ?? null,
          metadata: parsed.data.metadata ?? null
        }
      };
      sourceHashes.set(dedupeKey, skill);
      skills.push(skill);
    }

    const sourceSkills = skills.filter((skill) => skill.source === source.id);
    const reservedNames = new Set(skills
      .filter((skill) => skill.source !== source.id)
      .map((skill) => skill.installName));
    makeInstallNamesUnique(sourceSkills, source.id, reservedNames, Boolean(source.prefixCollisions));
    sourceRows.push(makeSourceSummary(source, {
      skillCount: sourceSkills.length,
      sizeBytes: sourceSkills.reduce((sum, skill) => sum + skill.sizeBytes, 0),
      withScripts: sourceSkills.filter((skill) => skill.hasScripts).length
    }));
  }

  skills.sort((a, b) => a.id.localeCompare(b.id));
  sourceRows.sort((a, b) => b.skillCount - a.skillCount || a.id.localeCompare(b.id));

  const byTag = {};
  for (const skill of skills) {
    for (const tag of skill.tags) byTag[tag] = (byTag[tag] ?? 0) + 1;
  }
  const topTags = Object.entries(byTag)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 50)
    .map(([tag, count]) => ({ tag, count }));

  const stats = {
    generatedAt: nowIso(),
    catalogVersion: 1,
    totalSkills: skills.length,
    totalSources: sourceRows.filter((source) => source.enabled && source.status !== 'unavailable').length,
    activeSources: sourceRows.filter((source) => source.enabled && source.status !== 'unavailable' && source.skillCount > 0).length,
    vendoredSkills: skills.filter((skill) => !skill.sourceRoot.startsWith('.cache/')).length,
    remoteSkills: skills.filter((skill) => skill.sourceRoot.startsWith('.cache/')).length,
    totalBytes: skills.reduce((sum, skill) => sum + skill.sizeBytes, 0),
    withScripts: skills.filter((skill) => skill.hasScripts).length,
    withReferences: skills.filter((skill) => skill.hasReferences).length,
    duplicateSkills,
    bySource: sourceRows.map((source) => ({
      id: source.id,
      name: source.name,
      count: source.skillCount,
      license: source.license,
      vendored: source.vendored
    })),
    topTags,
    missingSources,
    warningCount: warnings.length
  };

  return {
    skills,
    sources: sourceRows,
    stats,
    warnings,
    missingSources
  };
}

function escapeMarkdown(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function renderCatalogMarkdown(catalog) {
  const { sources, skills, stats } = catalog;
  const lines = [];
  lines.push('# Skill Master Catalog');
  lines.push('');
  lines.push(`Generated: ${stats.generatedAt}`);
  lines.push('');
  lines.push(`**${stats.totalSkills} skills** from **${stats.activeSources} active sources**. ${stats.vendoredSkills} are vendored in this repository; ${stats.remoteSkills} are fetched from pinned upstream commits.`);
  lines.push('');
  lines.push('Use `node bin/skills.mjs search <query>` or filter `catalog/skills.json`.');
  lines.push('');
  lines.push('## Sources');
  lines.push('');
  lines.push('| Source | Skills | License | Mode | Upstream |');
  lines.push('|---|---:|---|---|---|');
  for (const source of sources) {
    const mode = source.vendored ? 'vendored' : 'pinned fetch';
    const homepage = source.homepage ? `[${source.id}](${source.homepage})` : source.id;
    lines.push(`| ${escapeMarkdown(source.name)} | ${source.skillCount} | ${source.license} | ${mode} | ${homepage} |`);
  }
  lines.push('');
  for (const source of sources) {
    const sourceSkills = skills.filter((skill) => skill.source === source.id);
    if (!sourceSkills.length) continue;
    lines.push(`## ${source.name} (${source.skillCount})`);
    lines.push('');
    if (source.description) {
      lines.push(`> ${escapeMarkdown(source.description)}`);
      lines.push('');
    }
    lines.push('| ID | Name | Description | Tags |');
    lines.push('|---|---|---|---|');
    for (const skill of sourceSkills) {
      lines.push(`| \`${escapeMarkdown(skill.id)}\` | ${escapeMarkdown(skill.name)} | ${escapeMarkdown(truncate(skill.description, 150))} | ${escapeMarkdown(skill.tags.slice(0, 6).join(', '))} |`);
    }
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

export async function writeCatalog(repoRoot, catalog) {
  const catalogDir = path.join(repoRoot, 'catalog');
  await ensureDir(catalogDir);
  await writeJson(path.join(catalogDir, 'skills.json'), catalog.skills);
  await writeJson(path.join(catalogDir, 'sources.json'), {
    generatedAt: catalog.stats.generatedAt,
    totalSkills: catalog.stats.totalSkills,
    sources: catalog.sources
  });
  await writeJson(path.join(catalogDir, 'stats.json'), catalog.stats);
  await writeJson(path.join(catalogDir, 'warnings.json'), catalog.warnings);
  await fsp.writeFile(path.join(catalogDir, 'CATALOG.md'), renderCatalogMarkdown(catalog), 'utf8');
}

export async function loadCatalog(repoRoot) {
  const skills = await readJson(path.join(repoRoot, 'catalog', 'skills.json'), null);
  if (!skills) return null;
  const stats = await readJson(path.join(repoRoot, 'catalog', 'stats.json'), null);
  const sources = await readJson(path.join(repoRoot, 'catalog', 'sources.json'), null);
  return { skills, stats, sources };
}
