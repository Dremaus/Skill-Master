import path from 'node:path';
import fsp from 'node:fs/promises';
import {
  findRepoRoot,
  formatBytes,
  readJson
} from '../lib/util.mjs';

const repoRoot = await findRepoRoot(process.cwd());
const stats = await readJson(path.join(repoRoot, 'catalog', 'stats.json'));
const sourcesFile = await readJson(path.join(repoRoot, 'catalog', 'sources.json'));
if (!stats || !sourcesFile) {
  throw new Error('Missing catalog. Run `npm run index` first.');
}

const sources = sourcesFile.sources ?? [];
const statsBlock = [
  '<!-- STATS:START -->',
  `**${stats.totalSkills.toLocaleString('en-US')} skills** from **${stats.activeSources} active sources**.`,
  '',
  '| Metric | Value |',
  '|---|---:|',
  `| Skills | ${stats.totalSkills.toLocaleString('en-US')} |`,
  `| Active sources | ${stats.activeSources} |`,
  `| Vendored (offline) | ${stats.vendoredSkills.toLocaleString('en-US')} |`,
  `| Pinned / fetched | ${stats.remoteSkills.toLocaleString('en-US')} |`,
  `| Skills with scripts | ${stats.withScripts.toLocaleString('en-US')} |`,
  `| Skills with references | ${stats.withReferences.toLocaleString('en-US')} |`,
  `| Indexed size | ${formatBytes(stats.totalBytes)} |`,
  `| Catalog generated | ${stats.generatedAt} |`,
  '',
  '| Top sources | Skills |',
  '|---|---:|',
  ...stats.bySource
    .filter((source) => source.count > 0)
    .slice(0, 10)
    .map((source) => `| ${source.name} | ${source.count} |`),
  '<!-- STATS:END -->'
].join('\n');

const sourcesBlock = [
  '<!-- SOURCES:START -->',
  '| Source | Skills | License | Mode | Upstream |',
  '|---|---:|---|---|---|',
  ...sources
    .filter((source) => source.enabled !== false)
    .sort((a, b) => b.skillCount - a.skillCount || a.id.localeCompare(b.id))
    .map((source) => {
      const mode = source.vendored ? 'vendored' : 'pinned fetch';
      const upstream = source.homepage ? `[${source.id}](${source.homepage})` : source.id;
      return `| ${source.name} | ${source.skillCount} | ${source.license} | ${mode} | ${upstream} |`;
    }),
  '',
  '_Counts are generated. Some sources are fetched only after `npm run sync`; run `npm run index` to refresh._',
  '<!-- SOURCES:END -->'
].join('\n');

const readmePath = path.join(repoRoot, 'README.md');
let readme = await fsp.readFile(readmePath, 'utf8');
readme = readme.replace(/<!-- STATS:START -->[\s\S]*?<!-- STATS:END -->/, statsBlock);
readme = readme.replace(/<!-- SOURCES:START -->[\s\S]*?<!-- SOURCES:END -->/, sourcesBlock);
await fsp.writeFile(readmePath, readme, 'utf8');
console.log(`updated README.md (${stats.totalSkills} skills, ${sources.length} sources)`);
