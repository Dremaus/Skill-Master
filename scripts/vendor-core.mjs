import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  copyDir,
  ensureDir,
  findRepoRoot,
  nowIso,
  pathExists,
  removeDir,
  run,
  writeJson
} from '../lib/util.mjs';

const repoRoot = await findRepoRoot(process.cwd());
const dryRun = process.argv.includes('--dry-run');

const sources = [
  {
    id: 'ecc',
    repo: 'https://github.com/affaan-m/ECC.git',
    ref: 'main',
    sparse: ['skills/**'],
    copyFrom: 'skills',
    destination: 'skills/ecc',
    license: 'MIT'
  },
  {
    id: 'rea',
    repo: 'https://github.com/morluto/rea.git',
    ref: 'main',
    sparse: ['.agents/skills/**'],
    copyFrom: '.agents/skills',
    destination: 'skills/rea',
    license: 'MIT'
  },
  {
    id: 'unslop',
    repo: 'https://github.com/erkamyaman/unslop-anything.git',
    ref: 'main',
    copyFrom: 'skills/unslop-anything',
    destination: 'skills/unslop-anything',
    license: 'MIT'
  },
  {
    id: 'anatomy',
    repo: 'https://github.com/wheresryan22/anatomy.git',
    ref: 'main',
    copyFrom: '.',
    destination: 'skills/anatomy',
    excludeDirs: ['.github', 'evals', 'tests'],
    license: 'MIT'
  },
  {
    id: 'book-to-skill',
    repo: 'https://github.com/virgiliojr94/book-to-skill.git',
    ref: 'master',
    copyFrom: '.',
    destination: 'skills/book-to-skill',
    excludeDirs: ['.github', 'tests', 'evals', 'docs', 'tools'],
    license: 'MIT'
  }
];

for (const source of sources) {
  const cache = path.join(repoRoot, '.cache', 'vendor', source.id);
  console.log(`\n== ${source.id}`);
  if (dryRun) {
    console.log(`[dry-run] clone ${source.repo} -> ${cache}`);
    console.log(`[dry-run] copy ${source.copyFrom} -> ${source.destination}`);
    continue;
  }

  if (await pathExists(cache)) {
    run('git', ['-C', cache, 'fetch', '--depth', '1', 'origin', source.ref]);
    run('git', ['-C', cache, 'reset', '--hard', 'FETCH_HEAD']);
  } else {
    await ensureDir(path.dirname(cache));
    const args = ['clone', '--depth', '1', '--filter=blob:none'];
    if (source.sparse?.length) args.push('--sparse');
    args.push('--branch', source.ref, source.repo, cache);
    run('git', args);
  }
  if (source.sparse?.length) {
    run('git', ['-C', cache, 'sparse-checkout', 'init', '--no-cone']);
    run('git', ['-C', cache, 'sparse-checkout', 'set', '--no-cone', ...source.sparse]);
    run('git', ['-C', cache, 'reset', '--hard', 'HEAD']);
  }
  const commit = run('git', ['-C', cache, 'rev-parse', 'HEAD']).stdout.trim();
  const from = path.join(cache, source.copyFrom);
  const destination = path.join(repoRoot, source.destination);
  await removeDir(destination);
  await ensureDir(destination);
  await copyDir(from, destination, { ignoreDirs: source.excludeDirs ?? [] });
  await writeJson(path.join(destination, '.upstream.json'), {
    repo: source.repo,
    ref: source.ref,
    commit,
    license: source.license,
    vendoredAt: nowIso(),
    upstreamPath: source.copyFrom
  });
  console.log(`vendored ${source.id} @ ${commit}`);
}
