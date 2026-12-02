import path from 'node:path';
import {
  findRepoRoot,
  parseArgs,
  printJson
} from '../lib/util.mjs';
import { syncAll } from '../lib/sources.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const repoRoot = await findRepoRoot(flags.repo ? path.resolve(flags.repo) : process.cwd());
const result = await syncAll(repoRoot, {
  only: flags.source,
  locked: Boolean(flags.locked),
  refresh: Boolean(flags.refresh),
  dryRun: Boolean(flags['dry-run']),
  logger: flags.json ? (message) => console.error(message) : console.log
});

if (flags.json) {
  printJson(result);
} else {
  const failed = result.results.filter((entry) => entry.error);
  const synced = result.results.filter((entry) => entry.commit);
  console.log('');
  console.log(`synced ${synced.length}; failed ${failed.length}; skipped ${result.results.length - synced.length - failed.length}`);
  for (const entry of failed) console.error(`FAIL ${entry.id}: ${entry.error}`);
}
if (result.results.some((entry) => entry.error)) process.exitCode = 1;
