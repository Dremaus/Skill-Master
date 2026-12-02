import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  ensureDir,
  isWindows,
  nowIso,
  pathExists,
  removeDir,
  writeJson,
  readJson
} from './util.mjs';
import { copyDir } from './util.mjs';
import { resolveTarget } from './targets.mjs';
import { loadSourceConfig, ensureSource, sourceRoot } from './sources.mjs';

export const MANIFEST_NAME = '.skill-master.json';

export async function loadManifest(root) {
  const manifest = await readJson(path.join(root, MANIFEST_NAME), null);
  if (!manifest) {
    return {
      version: 1,
      managedBy: 'skill-master',
      updatedAt: null,
      skills: {}
    };
  }
  if (!manifest.skills || typeof manifest.skills !== 'object') manifest.skills = {};
  return manifest;
}

export async function writeManifest(root, manifest) {
  manifest.updatedAt = nowIso();
  await writeJson(path.join(root, MANIFEST_NAME), manifest);
}

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function resolveSelectors(catalog, selectors) {
  const selected = new Map();
  const byId = new Map(catalog.skills.map((skill) => [normalize(skill.id), skill]));
  const byName = new Map();
  for (const skill of catalog.skills) {
    const keys = new Set([normalize(skill.installName), normalize(skill.name)]);
    for (const key of keys) {
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(skill);
    }
  }

  for (const selector of selectors) {
    const key = normalize(selector);
    if (byId.has(key)) {
      const skill = byId.get(key);
      selected.set(skill.id, skill);
      continue;
    }
    const matches = byName.get(key) ?? [];
    if (matches.length === 1) {
      selected.set(matches[0].id, matches[0]);
      continue;
    }
    if (matches.length > 1) {
      throw new Error(`Selector "${selector}" is ambiguous. Use one of:\n${matches.map((skill) => `  ${skill.id}`).join('\n')}`);
    }
    const partial = catalog.skills.filter((skill) => normalize(skill.id).includes(key) || normalize(skill.name).includes(key));
    const suggestions = partial.slice(0, 8).map((skill) => `  ${skill.id}`);
    throw new Error(`Unknown skill "${selector}".${suggestions.length ? ` Did you mean:\n${suggestions.join('\n')}` : ''}`);
  }
  return [...selected.values()];
}

export function selectSkills(catalog, options = {}) {
  let skills = catalog.skills;
  if (options.source) skills = skills.filter((skill) => skill.source === options.source);
  if (options.tag) skills = skills.filter((skill) => skill.tags.includes(options.tag));
  if (options.selectors?.length) {
    const selected = resolveSelectors(catalog, options.selectors);
    const allowed = new Set(skills.map((skill) => skill.id));
    skills = selected.filter((skill) => allowed.has(skill.id));
  }
  if (options.limit) skills = skills.slice(0, options.limit);
  return skills;
}

async function sourceForSkill(repoRoot, skill, options = {}) {
  const skillRoot = path.resolve(repoRoot, skill.sourceRoot, skill.path);
  if (await pathExists(path.join(skillRoot, 'SKILL.md'))) return skillRoot;

  const config = await loadSourceConfig(repoRoot);
  const source = config.sources.find((entry) => entry.id === skill.source);
  if (!source) throw new Error(`Source "${skill.source}" is not in sources.json`);
  if (options.noFetch) {
    throw new Error(`Source "${skill.source}" is not available locally at ${skillRoot}. Run npm run sync (without --no-fetch).`);
  }
  await ensureSource(repoRoot, source, { logger: options.logger });
  if (await pathExists(path.join(skillRoot, 'SKILL.md'))) return skillRoot;
  throw new Error(`Skill files for "${skill.id}" were not found at ${skillRoot} after syncing ${skill.source}`);
}

function assertInside(root, candidate) {
  const resolvedRoot = path.resolve(root);
  const resolved = path.resolve(candidate);
  const relative = path.relative(resolvedRoot, resolved);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Refusing to write outside target root: ${resolved}`);
  }
  return resolved;
}

async function installOne(targetRoot, manifest, skill, options) {
  const destination = assertInside(targetRoot, path.join(targetRoot, skill.installName));
  const existing = manifest.skills[skill.id];
  const destinationExists = await pathExists(destination);
  const owner = Object.values(manifest.skills).find((entry) => path.resolve(targetRoot, entry.path) === destination);
  const sourceDir = await sourceForSkill(options.repoRoot, skill, options);

  if (destinationExists) {
    if (owner && owner.id !== skill.id) {
      const message = `Target already contains "${skill.installName}" for ${owner.id}`;
      if (options.bulk && !options.force) {
        options.logger(`skip ${skill.id}: ${message}`);
        return { skipped: true, reason: message };
      }
      if (!options.force) throw new Error(`${message}. Use --force to replace it.`);
      await removeDir(destination);
    } else if (!owner && !options.force && !existing) {
      const message = `Target already contains an unmanaged "${skill.installName}" directory`;
      if (options.bulk) {
        options.logger(`skip ${skill.id}: ${message}`);
        return { skipped: true, reason: message };
      }
      throw new Error(`${message}. Use --force to replace it.`);
    } else {
      await removeDir(destination);
    }
  }

  await ensureDir(path.dirname(destination));
  const copyOptions = {
    ignoreDirs: ['.git', 'node_modules', '__pycache__', '.venv', 'venv']
  };
  let mode = 'copy';
  if (options.link) {
    try {
      await fsp.symlink(sourceDir, destination, isWindows ? 'junction' : 'dir');
      mode = 'link';
    } catch (error) {
      options.logger(`symlink failed for ${skill.id}; falling back to copy (${error.message})`);
      await copyDir(sourceDir, destination, copyOptions);
    }
  } else {
    await copyDir(sourceDir, destination, copyOptions);
  }

  manifest.skills[skill.id] = {
    id: skill.id,
    name: skill.name,
    path: skill.installName,
    source: skill.source,
    version: skill.version ?? null,
    hash: skill.hash,
    mode,
    installedAt: nowIso()
  };
  return { installed: true, destination, mode };
}

export async function installSkills({ repoRoot, catalog, selectors = [], target, project = false, link = false, force = false, dryRun = false, noFetch = false, all = false, source, tag, limit, logger = console.log }) {
  if (!catalog?.skills?.length) throw new Error('Catalog is empty. Run `npm run index` first.');
  const skills = selectSkills(catalog, {
    selectors,
    source,
    tag,
    all,
    limit
  });
  if (!skills.length) throw new Error('No skills matched the selection.');
  const bulk = Boolean(all || source || tag || skills.length > 1);
  const resolved = resolveTarget(target || 'claude', { project });
  const targets = Array.isArray(resolved) ? resolved : [resolved];

  const summary = [];
  for (const resolvedTarget of targets) {
    if (dryRun) {
      logger(`[dry-run] ${resolvedTarget.name}: ${skills.length} skill(s) -> ${resolvedTarget.root}`);
      for (const skill of skills.slice(0, 20)) logger(`  ${skill.id} -> ${skill.installName}`);
      if (skills.length > 20) logger(`  ... and ${skills.length - 20} more`);
      summary.push({ target: resolvedTarget, installed: 0, skipped: 0, dryRun: true, total: skills.length });
      continue;
    }
    await ensureDir(resolvedTarget.root);
    const manifest = await loadManifest(resolvedTarget.root);
    let installed = 0;
    let skipped = 0;
    for (const skill of skills) {
      try {
        const result = await installOne(resolvedTarget.root, manifest, skill, {
          repoRoot,
          link,
          force,
          bulk,
          noFetch,
          logger
        });
        if (result.skipped) skipped += 1;
        else {
          installed += 1;
          logger(`installed ${skill.id} -> ${path.join(resolvedTarget.root, skill.installName)}`);
        }
      } catch (error) {
        if (bulk && !force) {
          skipped += 1;
          logger(`skip ${skill.id}: ${error.message}`);
        } else {
          throw error;
        }
      }
    }
    await writeManifest(resolvedTarget.root, manifest);
    summary.push({ target: resolvedTarget, installed, skipped, total: skills.length });
  }
  return summary;
}

export async function uninstallSkills({ repoRoot, catalog, selectors = [], target, project = false, all = false, source, dryRun = false, logger = console.log }) {
  const resolved = resolveTarget(target || 'claude', { project });
  const targets = Array.isArray(resolved) ? resolved : [resolved];
  const summary = [];
  for (const resolvedTarget of targets) {
    const manifest = await loadManifest(resolvedTarget.root);
    let ids = Object.keys(manifest.skills);
    if (selectors.length) {
      const selected = resolveSelectors(catalog, selectors);
      const allowed = new Set(selected.map((skill) => skill.id));
      ids = ids.filter((id) => allowed.has(id));
    }
    if (source) {
      ids = ids.filter((id) => manifest.skills[id].source === source);
    }
    if (all) ids = Object.keys(manifest.skills);
    if (!ids.length) {
      logger(`nothing to remove from ${resolvedTarget.root}`);
      summary.push({ target: resolvedTarget, removed: 0 });
      continue;
    }
    let removed = 0;
    for (const id of ids) {
      const entry = manifest.skills[id];
      if (!entry) continue;
      const destination = assertInside(resolvedTarget.root, path.join(resolvedTarget.root, entry.path));
      if (dryRun) {
        logger(`[dry-run] remove ${id} (${destination})`);
      } else {
        await fsp.rm(destination, { recursive: true, force: true });
        delete manifest.skills[id];
        removed += 1;
        logger(`removed ${id}`);
      }
    }
    if (!dryRun) await writeManifest(resolvedTarget.root, manifest);
    summary.push({ target: resolvedTarget, removed, dryRun });
  }
  return summary;
}

export async function exportSkills({ repoRoot, catalog, outDir, selectors = [], source, tag, all = true, limit, link = false, force = false, dryRun = false, noFetch = false, logger = console.log }) {
  if (!catalog?.skills?.length) throw new Error('Catalog is empty. Run `npm run index` first.');
  const skills = selectSkills(catalog, { selectors, source, tag, all, limit });
  if (!skills.length) throw new Error('No skills matched the export selection.');
  if (!dryRun) await ensureDir(outDir);
  let exported = 0;
  let skipped = 0;
  for (const skill of skills) {
    const destination = assertInside(outDir, path.join(outDir, skill.source, skill.installName));
    if (await pathExists(destination)) {
      if (!force) {
        skipped += 1;
        logger(`skip ${skill.id}: ${destination} already exists (use --force)`);
        continue;
      }
      await removeDir(destination);
    }
    if (dryRun) {
      logger(`[dry-run] export ${skill.id} -> ${destination}`);
      exported += 1;
      continue;
    }
    const sourceDir = await sourceForSkill(repoRoot, skill, { noFetch, logger });
    await ensureDir(path.dirname(destination));
    if (link) {
      try {
        await fsp.symlink(sourceDir, destination, isWindows ? 'junction' : 'dir');
      } catch {
        await copyDir(sourceDir, destination, { ignoreDirs: ['.git', 'node_modules', '__pycache__', '.venv', 'venv'] });
      }
    } else {
      await copyDir(sourceDir, destination, { ignoreDirs: ['.git', 'node_modules', '__pycache__', '.venv', 'venv'] });
    }
    exported += 1;
    logger(`exported ${skill.id} -> ${destination}`);
  }
  if (!dryRun) {
    await writeJson(path.join(outDir, '.skill-master-export.json'), {
      version: 1,
      generatedAt: nowIso(),
      total: skills.length,
      exported,
      skipped
    });
  }
  return { outDir, total: skills.length, exported, skipped, dryRun };
}

export async function installedSkills(target, project = false) {
  const resolved = resolveTarget(target || 'claude', { project });
  const roots = Array.isArray(resolved) ? resolved : [resolved];
  const rows = [];
  for (const root of roots) {
    const manifest = await loadManifest(root.root);
    rows.push({
      target: root,
      skills: Object.values(manifest.skills)
    });
  }
  return rows;
}
