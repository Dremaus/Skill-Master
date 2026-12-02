import path from 'node:path';
import {
  findRepoRoot,
  parseArgs,
  printJson
} from '../lib/util.mjs';
import { buildCatalog, writeCatalog } from '../lib/indexer.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const repoRoot = await findRepoRoot(flags.repo ? path.resolve(flags.repo) : process.cwd());
const catalog = await buildCatalog(repoRoot, {
  logger: flags.json ? (message) => console.error(message) : console.log
});
await writeCatalog(repoRoot, catalog);

if (flags.json) {
  printJson(catalog.stats);
} else {
  console.log('');
  console.log(`indexed ${catalog.stats.totalSkills} skills from ${catalog.stats.activeSources} active source(s)`);
  console.log(`vendored ${catalog.stats.vendoredSkills}; remote ${catalog.stats.remoteSkills}; warnings ${catalog.warnings.length}`);
  console.log('wrote catalog/skills.json, catalog/sources.json, catalog/stats.json, catalog/warnings.json, catalog/CATALOG.md');
  if (catalog.missingSources.length) {
    console.log(`not synced: ${catalog.missingSources.map((source) => source.id).join(', ')}`);
  }
}
