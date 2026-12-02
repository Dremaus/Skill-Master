import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const isWindows = process.platform === 'win32';

export function expandHome(input) {
  if (!input) return input;
  if (input === '~') return os.homedir();
  if (input.startsWith('~/') || input.startsWith('~\\')) {
    return path.join(os.homedir(), input.slice(2));
  }
  return input;
}

export function packageRoot(importMetaUrl) {
  return path.resolve(path.dirname(fileURLToPath(importMetaUrl)), '..');
}

export async function pathExists(target) {
  try {
    await fsp.access(target);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

export async function readText(file) {
  return fsp.readFile(file, 'utf8');
}

export async function readJson(file, fallback = null) {
  try {
    return JSON.parse(await readText(file));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

export async function writeJson(file, value) {
  await ensureDir(path.dirname(file));
  const tmp = `${file}.tmp-${process.pid}`;
  await fsp.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  await fsp.rename(tmp, file);
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function shortHash(value, length = 8) {
  return sha256(String(value)).slice(0, length);
}

export function nowIso() {
  return new Date().toISOString();
}

export function slugify(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._/-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-./]+|[-./]+$/g, '');
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

export function truncate(value, length = 160) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length <= length ? text : `${text.slice(0, Math.max(0, length - 1))}…`;
}

export function relativePosix(from, to) {
  return path.relative(from, to).split(path.sep).join('/');
}

export function resolveFrom(root, value) {
  if (!value) return value;
  return path.isAbsolute(value) ? value : path.join(root, value);
}

const DEFAULT_IGNORE_DIRS = new Set([
  '.git',
  '.hg',
  '.svn',
  '.cache',
  'node_modules',
  '.venv',
  'venv',
  'env',
  '__pycache__',
  '.pytest_cache',
  '.mypy_cache',
  '.next',
  '.turbo',
  'dist',
  'build',
  'coverage',
  'target'
]);

export function ignoreDirSet(extra = []) {
  return new Set([...DEFAULT_IGNORE_DIRS, ...extra]);
}

async function walkInternal(root, options, out) {
  let entries;
  try {
    entries = await fsp.readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EACCES') return;
    throw error;
  }
  for (const entry of entries) {
    const absolute = path.join(root, entry.name);
    if (entry.isSymbolicLink()) {
      if (!options.followSymlinks) continue;
      let stat;
      try {
        stat = await fsp.stat(absolute);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        if (options.ignoreDirs?.has(entry.name)) continue;
        await walkInternal(absolute, options, out);
      } else if (stat.isFile()) {
        out.push(absolute);
      }
      continue;
    }
    if (entry.isDirectory()) {
      if (options.ignoreDirs?.has(entry.name)) continue;
      await walkInternal(absolute, options, out);
    } else if (entry.isFile()) {
      out.push(absolute);
    }
  }
}

export async function walkFiles(root, options = {}) {
  const out = [];
  await walkInternal(root, {
    ignoreDirs: options.ignoreDirs ?? ignoreDirSet(),
    followSymlinks: options.followSymlinks ?? false
  }, out);
  return out;
}

export async function findSkillFiles(root, options = {}) {
  const files = await walkFiles(root, options);
  return files
    .filter((file) => path.basename(file).toLowerCase() === 'skill.md')
    .sort((a, b) => a.localeCompare(b));
}

export async function directorySize(dir) {
  const files = await walkFiles(dir);
  let bytes = 0;
  for (const file of files) {
    try {
      const stat = await fsp.stat(file);
      bytes += stat.size;
    } catch {
      // A file may disappear while scanning; ignore it.
    }
  }
  return { bytes, files: files.length };
}

export async function copyDir(src, dest, options = {}) {
  await ensureDir(path.dirname(dest));
  const ignoreDirs = ignoreDirSet(options.ignoreDirs ?? []);
  const filter = (source) => {
    const base = path.basename(source);
    if (ignoreDirs.has(base)) return false;
    if (typeof options.filter === 'function') return options.filter(source);
    return true;
  };
  await fsp.cp(src, dest, {
    recursive: true,
    force: true,
    errorOnExist: false,
    filter
  });
}

export async function removeDir(target) {
  await fsp.rm(target, { recursive: true, force: true });
}

export function run(command, args = [], options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    encoding: 'utf8',
    timeout: options.timeout ?? 0,
    maxBuffer: options.maxBuffer ?? 64 * 1024 * 1024,
    shell: options.shell ?? false,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GIT_HTTP_LOW_SPEED_LIMIT: '1000',
      GIT_HTTP_LOW_SPEED_TIME: '60',
      ...(options.env ?? {})
    }
  });
  if (result.error) throw result.error;
  if (options.check !== false && result.status !== 0) {
    const detail = (result.stderr || result.stdout || '').trim();
    throw new Error(`${command} ${args.join(' ')} failed with exit ${result.status}${detail ? `: ${detail}` : ''}`);
  }
  return {
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? ''
  };
}

export function commandExists(command) {
  const probe = isWindows ? 'where.exe' : 'which';
  const result = spawnSync(probe, [command], { encoding: 'utf8' });
  return result.status === 0;
}

export async function findRepoRoot(start = process.cwd()) {
  let current = path.resolve(start);
  for (;;) {
    const candidate = path.join(current, 'sources.json');
    if (fs.existsSync(candidate)) return current;
    const parent = path.dirname(current);
    if (parent === current) return path.resolve(start);
    current = parent;
  }
}

export function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  const aliases = {
    h: 'help',
    j: 'json',
    f: 'force',
    p: 'project',
    l: 'link',
    a: 'all',
    y: 'yes'
  };
  const valueFlags = new Set([
    'target',
    'source',
    'tag',
    'search',
    'limit',
    'repo',
    'cwd',
    'out',
    'skill',
    'name',
    'format',
    'q'
  ]);

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--') {
      positionals.push(...argv.slice(index + 1));
      break;
    }
    if (arg.startsWith('--')) {
      let key = arg.slice(2);
      let value = true;
      const equals = key.indexOf('=');
      if (equals !== -1) {
        value = key.slice(equals + 1);
        key = key.slice(0, equals);
      } else if (valueFlags.has(key) && index + 1 < argv.length && !argv[index + 1].startsWith('-')) {
        value = argv[index + 1];
        index += 1;
      }
      if (key.startsWith('no-') && value === true) {
        flags[key.slice(3)] = false;
      } else {
        flags[key] = value;
      }
      continue;
    }
    if (arg.startsWith('-') && arg.length === 2) {
      const key = aliases[arg.slice(1)] ?? arg.slice(1);
      flags[key] = true;
      continue;
    }
    positionals.push(arg);
  }

  return { positionals, flags };
}

export function flagNumber(flags, key, fallback = undefined) {
  if (flags[key] === undefined) return fallback;
  const value = Number(flags[key]);
  if (!Number.isFinite(value)) throw new Error(`--${key} must be a number`);
  return value;
}

export function printJson(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

export function pad(value, length) {
  const text = String(value ?? '');
  if (text.length >= length) return text;
  return text + ' '.repeat(length - text.length);
}

export function table(rows, columns) {
  const widths = columns.map((column) => {
    const cellWidths = rows.map((row) => String(column.value(row) ?? '').length);
    return Math.min(column.max ?? 60, Math.max(column.header.length, ...cellWidths));
  });
  const header = columns.map((column, index) => pad(column.header, widths[index])).join('  ');
  const separator = widths.map((width) => '-'.repeat(width)).join('  ');
  const body = rows.map((row) => columns
    .map((column, index) => pad(truncate(column.value(row), widths[index]), widths[index]))
    .join('  '));
  return [header, separator, ...body].join('\n');
}

export function assertSafeRelative(relative) {
  const normalized = relative.replace(/\\/g, '/');
  if (normalized.startsWith('/') || normalized.includes('../') || normalized === '..') {
    throw new Error(`Unsafe relative path: ${relative}`);
  }
  return normalized;
}
