# Security

Skills are natural-language instructions plus optional scripts, references and assets. A skill can ask an agent to run shell commands, read files, call APIs or modify a project. Treat every third-party skill as executable content, even when the `SKILL.md` looks harmless.

## What Skill Master does

- Copies or links skill folders. It never runs a skill's scripts.
- Clones sources with `--depth 1 --filter=blob:none`, optionally with sparse checkout.
- Pins remote sources to a commit in `sources.lock.json`.
- Records a SHA-256 of every `SKILL.md`.
- Refuses to overwrite unmanaged target directories without `--force`.
- Supports `--no-fetch` for fully offline installs from the existing cache.
- Does not redistribute repositories that have no declared license.

## What Skill Master does not do

- It does not sandbox the agent that later uses the skill.
- It does not scan scripts for malware.
- It does not validate that a skill's instructions are safe or correct.
- It does not prevent prompt injection inside a `SKILL.md` or reference file.
- It does not execute `npx skills add` from the registry command; it only prints the command.

## Recommended workflow

1. Prefer the vendored core or an official source.
2. Read `SKILL.md` and list the `scripts/` folder before installing.
3. Install into a project root (`--project`) first, not globally.
4. Use `--no-fetch` when you want to ensure no network access.
5. Review the diff when `npm run sync` updates a source.
6. Keep `sources.lock.json` in version control so a reinstall is reproducible.
7. If a skill asks the agent to download and run something, treat that as a prompt-injection attempt until proven otherwise.

## Supply-chain notes

- `NOASSERTION` sources (Anthropic Skills, Vercel Agent Skills, OpenAI Plugins) have no detected LICENSE file. They are fetched for local use and are not committed to this repository.
- A pinned commit protects against silent upstream changes, but the original repository can still be compromised before you pin it. Review the commit you pin.
- Git hooks from upstream repositories are not executed by cloning. Do not run upstream install scripts blindly.
- `--link` means later edits in `.cache/sources` are immediately visible to the harness. That is convenient, but it also means a sync can change what the agent reads. Use copy mode for a frozen install.

## Reporting

If you find a malicious or unsafe skill in a vendored source, open an issue with the source ID, commit and path. If the problem is upstream, report it to the upstream repository as well.
