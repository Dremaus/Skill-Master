import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  ensureDir,
  nowIso,
  pathExists,
  readJson,
  removeDir,
  run,
  writeJson
} from './util.mjs';

export const CACHE_DIR = '.cache';
export const SOURCES_CACHE_DIR = path.join(CACHE_DIR, 'sources');
export const LOCK_FILE = 'sources.lock.json';

export async function loadSourceConfig(repoRoot) {
  const config = await readJson(path.join(repoRoot, 'sources.json'));
  if (!config || !Array.isArray(config.sources)) {
    throw new Error('sources.json must contain a "sources" array');
  }
  const seen = new Set();
  for (const source of config.sources) {
    if (!source.id) throw new Error('Every source needs an id');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(source.id)) {
      throw new Error(`Invalid source id "${source.id}"`);
    }
    if (seen.has(source.id)) throw new Error(`Duplicate source id "${source.id}"`);
    seen.add(source.id);
  }
  return config;
}

export function cachePath(repoRoot, source) {
  return path.join(repoRoot, SOURCES_CACHE_DIR, source.id);
}

export function sourceRoot(repoRoot, source) {
  return source.vendorPath
    ? path.join(repoRoot, source.vendorPath)
    : cachePath(repoRoot, source);
}

export function isVendored(source) {
  return Boolean(source.vendorPath);
}

export function sourceIsActive(source) {
  return source.enabled !== false && source.status !== 'unavailable';
}

export async function loadLock(repoRoot) {
  return readJson(path.join(repoRoot, LOCK_FILE), { version: 1, sources: {} });
}

export async function writeLock(repoRoot, lock) {
  await writeJson(path.join(repoRoot, LOCK_FILE), lock);
}

function looksLikeCommit(ref) {
  return /^[0-9a-f]{40}$/i.test(String(ref ?? ''));
}

function git(repoRoot, args, options = {}) {
  return run('git', ['-C', repoRoot, ...args], {
    check: options.check ?? true,
    timeout: options.timeout ?? 0
  });
}

function clone(repo, root, ref, sparse) {
  const args = ['clone', '--depth', '1', '--filter=blob:none'];
  if (sparse) args.push('--sparse');
  if (ref && !looksLikeCommit(ref)) args.push('--branch', ref);
  args.push(repo, root);
  return run('git', args, { timeout: 20 * 60 * 1000 });
}

function applySparse(root, source) {
  const patterns = source.sparse ?? [];
  if (!patterns.length) {
    try {
      git(root, ['sparse-checkout', 'disable']);
    } catch {
      // The repository may not use sparse checkout at all.
    }
    return;
  }
  git(root, ['sparse-checkout', 'init', '--no-cone']);
  git(root, ['sparse-checkout', 'set', '--no-cone', ...patterns]);
  git(root, ['reset', '--hard', 'HEAD']);
}

async function checkoutRef(root, source, ref) {
  const target = ref || source.ref || 'HEAD';
  try {
    git(root, ['fetch', '--depth', '1', 'origin', target], { timeout: 10 * 60 * 1000 });
    git(root, ['reset', '--hard', 'FETCH_HEAD']);
  } catch (error) {
    if (!looksLikeCommit(target)) throw error;
    git(root, ['fetch', 'origin', target], { timeout: 10 * 60 * 1000 });
    git(root, ['checkout', '--detach', target]);
    git(root, ['reset', '--hard', target]);
  }
}

export async function syncSource(repoRoot, source, options = {}) {
  const log = options.logger ?? (() => {});
  if (!sourceIsActive(source)) {
    return { id: source.id, skipped: true, reason: source.status ?? 'disabled' };
  }
  if (source.vendorPath) {
    return { id: source.id, skipped: true, reason: 'vendored', vendored: true };
  }
  if (!source.repo) {
    return { id: source.id, skipped: true, reason: 'no repository URL' };
  }

  const root = cachePath(repoRoot, source);
  const lock = await loadLock(repoRoot);
  const locked = options.locked ? lock.sources?.[source.id]?.commit : null;
  const targetRef = locked || source.ref || 'HEAD';

  if (options.dryRun) {
    log(`[dry-run] ${source.id}: ${source.repo} @ ${targetRef} -> ${root}`);
    return { id: source.id, dryRun: true, ref: targetRef, root };
  }

  await ensureDir(path.dirname(root));
  if (options.refresh && await pathExists(root)) {
    log(`refresh ${source.id}`);
    await removeDir(root);
  }

  try {
    if (!(await pathExists(path.join(root, '.git')))) {
      log(`clone ${source.id} (${targetRef})`);
      await clone(source.repo, root, targetRef, Boolean(source.sparse?.length));
    } else {
      log(`update ${source.id} (${targetRef})`);
      git(root, ['remote', 'set-url', 'origin', source.repo]);
      await checkoutRef(root, source, targetRef);
    }
    applySparse(root, source);
    const commit = git(root, ['rev-parse', 'HEAD']).stdout.trim();
    const counts = {
      id: source.id,
      repo: source.repo,
      ref: source.ref,
      requested: targetRef,
      commit,
      syncedAt: nowIso(),
      sparse: source.sparse ?? []
    };
    return { ...counts, root };
  } catch (error) {
    return { id: source.id, error: error.message, root };
  }
}

export async function syncAll(repoRoot, options = {}) {
  const config = await loadSourceConfig(repoRoot);
  const only = options.only ? new Set(Array.isArray(options.only) ? options.only : [options.only]) : null;
  const sources = config.sources.filter((source) => !only || only.has(source.id));
  const lock = await loadLock(repoRoot);
  const results = [];

  for (const source of sources) {
    const result = await syncSource(repoRoot, source, options);
    results.push(result);
    if (result.commit) {
      lock.sources[source.id] = {
        repo: source.repo,
        ref: source.ref,
        commit: result.commit,
        syncedAt: result.syncedAt,
        license: source.license,
        sparse: source.sparse ?? []
      };
      lock.generatedAt = nowIso();
      if (!options.dryRun) await writeLock(repoRoot, lock);
    }
  }

  lock.generatedAt = nowIso();
  if (!options.dryRun) await writeLock(repoRoot, lock);
  return { results, lock };
}

export async function ensureSource(repoRoot, source, options = {}) {
  const root = sourceRoot(repoRoot, source);
  if (await pathExists(root)) return root;
  const result = await syncSource(repoRoot, source, { ...options, refresh: false });
  if (result.error) throw new Error(`Cannot fetch source ${source.id}: ${result.error}`);
  return root;
}

export async function sourceStatuses(repoRoot) {
  const config = await loadSourceConfig(repoRoot);
  const rows = [];
  for (const source of config.sources) {
    const root = sourceRoot(repoRoot, source);
    rows.push({
      id: source.id,
      name: source.name,
      vendored: isVendored(source),
      active: sourceIsActive(source),
      available: await pathExists(root),
      root,
      license: source.license,
      repo: source.repo
    });
  }
  return rows;
}

export async function removeSourceCache(repoRoot, sourceId) {
  const config = await loadSourceConfig(repoRoot);
  const source = config.sources.find((entry) => entry.id === sourceId);
  if (!source) throw new Error(`Unknown source: ${sourceId}`);
  if (source.vendorPath) throw new Error(`${sourceId} is vendored and cannot be removed with removeSourceCache`);
  await fsp.rm(cachePath(repoRoot, source), { recursive: true, force: true });
}
