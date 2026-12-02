import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  ensureDir,
  nowIso,
  pathExists,
  readJson,
  writeJson
} from './util.mjs';

const SEARCH_ENDPOINT = 'https://skills.sh/api/search';
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_DIR = path.join('.cache', 'registry');

function cacheKey(query) {
  return query.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'all';
}

export async function searchRegistry(repoRoot, query, options = {}) {
  const normalized = String(query ?? '').trim();
  if (normalized.length < 2) {
    throw new Error('Registry search needs at least 2 characters');
  }
  const cacheDir = path.join(repoRoot, CACHE_DIR);
  const cacheFile = path.join(cacheDir, `${cacheKey(normalized)}.json`);
  if (!options.refresh && await pathExists(cacheFile)) {
    const cached = await readJson(cacheFile, null);
    if (cached && Date.now() - Date.parse(cached.fetchedAt) < CACHE_TTL_MS) {
      return { ...cached, cached: true };
    }
  }

  const url = `${SEARCH_ENDPOINT}?q=${encodeURIComponent(normalized)}`;
  const response = await fetch(url, {
    headers: {
      accept: 'application/json',
      'user-agent': 'skill-master/1.0'
    }
  });
  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(`skills.sh returned non-JSON (HTTP ${response.status}): ${text.slice(0, 200)}`);
  }
  if (!response.ok || payload.error) {
    throw new Error(`skills.sh search failed (HTTP ${response.status}): ${payload.error ?? text.slice(0, 200)}`);
  }

  const skills = (payload.skills ?? []).map((skill) => ({
    id: skill.id ?? `${skill.source}/${skill.skillId}`,
    source: skill.source,
    skillId: skill.skillId,
    name: skill.name ?? skill.skillId,
    installs: Number(skill.installs ?? 0),
    isOfficial: Boolean(skill.isOfficial),
    installCommand: `npx skills add ${skill.source} --skill ${skill.skillId} -g`
  })).sort((a, b) => b.installs - a.installs);

  const result = {
    query: normalized,
    total: Number(payload.count ?? skills.length),
    fetchedAt: nowIso(),
    source: 'https://skills.sh',
    skills
  };
  await ensureDir(cacheDir);
  await writeJson(cacheFile, result);
  return result;
}

export function formatRegistryRows(result, limit = 30) {
  return result.skills.slice(0, limit);
}
