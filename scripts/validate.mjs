import path from 'node:path';
import {
  findRepoRoot,
  parseArgs,
  printJson
} from '../lib/util.mjs';
import { validateCatalog } from '../lib/validator.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const repoRoot = await findRepoRoot(flags.repo ? path.resolve(flags.repo) : process.cwd());
const result = await validateCatalog(repoRoot, { strict: Boolean(flags.strict) });

if (flags.json) {
  printJson(result);
} else {
  console.log(`checked ${result.checked} skills`);
  for (const error of result.errors) console.error(`ERROR ${error}`);
  const shownWarnings = flags.verbose ? result.warnings : result.warnings.slice(0, 20);
  for (const warning of shownWarnings) console.warn(`WARN  ${warning}`);
  if (result.warnings.length > shownWarnings.length) {
    console.warn(`... and ${result.warnings.length - shownWarnings.length} more warning(s); use --verbose to see all`);
  }
  console.log(`${result.errors.length} error(s), ${result.warnings.length} warning(s)`);
}
if (result.errors.length) process.exitCode = 1;
