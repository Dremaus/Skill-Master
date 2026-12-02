import path from 'node:path';
import {
  pathExists,
  readText,
  sha256
} from './util.mjs';
import { parseSkillDocument } from './frontmatter.mjs';
import { loadSourceConfig, isVendored, sourceRoot } from './sources.mjs';

export async function validateCatalog(repoRoot, options = {}) {
  const errors = [];
  const warnings = [];
  let checked = 0;

  let config;
  try {
    config = await loadSourceConfig(repoRoot);
  } catch (error) {
    return { errors: [`sources.json: ${error.message}`], warnings, checked };
  }
  const sourceById = new Map(config.sources.map((source) => [source.id, source]));

  let skills;
  try {
    skills = JSON.parse(await readText(path.join(repoRoot, 'catalog', 'skills.json')));
  } catch (error) {
    return { errors: [`catalog/skills.json: ${error.message}. Run npm run index.`], warnings, checked };
  }
  if (!Array.isArray(skills)) {
    return { errors: ['catalog/skills.json must be an array'], warnings, checked };
  }

  const ids = new Set();
  const namesBySource = new Map();
  for (const skill of skills) {
    checked += 1;
    if (!skill.id || typeof skill.id !== 'string') {
      errors.push('A catalog entry has no id');
      continue;
    }
    if (ids.has(skill.id)) errors.push(`duplicate skill id: ${skill.id}`);
    ids.add(skill.id);

    const source = sourceById.get(skill.source);
    if (!source) {
      errors.push(`${skill.id}: unknown source "${skill.source}"`);
      continue;
    }
    if (!source.enabled || source.status === 'unavailable') {
      warnings.push(`${skill.id}: source is disabled or unavailable`);
    }
    if (!skill.name || !skill.installName) errors.push(`${skill.id}: missing name or installName`);
    if (!/^[a-z0-9][a-z0-9._/-]*$/.test(skill.id)) warnings.push(`${skill.id}: id is not normalized`);
    if (skill.hash && !/^[0-9a-f]{64}$/.test(skill.hash)) errors.push(`${skill.id}: invalid hash`);
    if (skill.path?.includes('..')) errors.push(`${skill.id}: unsafe path`);
    if (!['MIT', 'Apache-2.0', 'NOASSERTION', 'BSD-3-Clause', 'ISC', 'MPL-2.0'].includes(skill.license)) {
      warnings.push(`${skill.id}: unusual license "${skill.license}"`);
    }

    const key = `${skill.source}:${skill.installName}`;
    const previous = namesBySource.get(key);
    if (previous) {
      warnings.push(`${skill.id}: install name "${skill.installName}" collides with ${previous}`);
    } else {
      namesBySource.set(key, skill.id);
    }

    if (isVendored(source)) {
      const skillFile = path.join(sourceRoot(repoRoot, source), skill.path, 'SKILL.md');
      if (!(await pathExists(skillFile))) {
        errors.push(`${skill.id}: vendored SKILL.md is missing at ${skill.path}`);
      }
    }
  }

  const vendoredSources = config.sources.filter((source) => isVendored(source));
  for (const source of vendoredSources) {
    const root = sourceRoot(repoRoot, source);
    if (!(await pathExists(root))) {
      errors.push(`vendored source ${source.id} is missing at ${source.vendorPath}`);
      continue;
    }
    if (!(await pathExists(path.join(root, 'SKILL.md')))) {
      const directSkills = skills.filter((skill) => skill.source === source.id);
      if (!directSkills.length) {
        warnings.push(`vendored source ${source.id} has no indexed skills`);
      }
    }
  }

  const active = config.sources.filter((source) => source.enabled !== false && source.status !== 'unavailable');
  const indexed = new Set(skills.map((skill) => skill.source));
  for (const source of active) {
    if (!indexed.has(source.id)) {
      const root = sourceRoot(repoRoot, source);
      if (!(await pathExists(root))) {
        warnings.push(`source ${source.id} is not synced and not indexed (run npm run sync)`);
      } else {
        warnings.push(`source ${source.id} is present but produced no skills`);
      }
    }
  }

  // Re-parse vendored frontmatter to catch drift between the catalog and the files.
  for (const source of vendoredSources) {
    const root = sourceRoot(repoRoot, source);
    if (!(await pathExists(root))) continue;
    for (const skill of skills.filter((entry) => entry.source === source.id)) {
      const skillFile = path.join(root, skill.path, 'SKILL.md');
      if (!(await pathExists(skillFile))) continue;
      const raw = await readText(skillFile);
      if (skill.hash && sha256(raw.replace(/\r\n/g, '\n')) !== skill.hash) {
        warnings.push(`${skill.id}: hash differs from catalog; run npm run index`);
      }
      const parsed = parseSkillDocument(raw, { folderName: path.basename(path.dirname(skillFile)) });
      for (const warning of [...parsed.errors, ...parsed.validation.warnings]) {
        warnings.push(`${skill.id}: ${warning}`);
      }
    }
  }

  if (options.strict) {
    errors.push(...warnings.splice(0));
  }

  return { errors, warnings, checked };
}
