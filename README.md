# Skill Master

**One repository. 2,000+ unique agent skills. Every major harness.**

Skill Master is a catalog, installer and source-pinning toolkit for agent skills. It vendors the essential libraries (ECC, REA, unslop-anything, Anatomy, book-to-skill) and indexes the rest from pinned upstream repositories: Anthropic, OpenAI, NVIDIA, Microsoft, Cloudflare, Vercel, Hugging Face, AWS, Chrome DevTools and Anthropic Knowledge Work.

It also connects to the live **skills.sh** registry (9,900+ published skills) for search when the local catalog does not have what you need.

```text
git clone https://github.com/Dremaus/Skill-Master.git
cd Skill-Master
node bin/skills.mjs stats
node bin/skills.mjs install unslop-anything --target claude
```

No build step. No runtime dependencies. Node.js 20+ and git.

---

## Co to jest (PL)

Skill Master to jedno miejsce na wszystkie najważniejsze biblioteki skilli dla agentów AI. Repozytorium zawiera:

- **ECC** — 328 skilli inżynierskich, bezpieczeństwa, architektury, testów, produktu i operacji.
- **REA / Reverse Engineer Anything** — 6 skilli do analizy binarek, firmware'u, aplikacji mobilnych, Electron i przeglądarek.
- **unslop-anything** — wykrywanie i naprawa „AI slopu” w UI/UX.
- **Anatomy** — izometryczne, interaktywne diagramy SVG/WebGL.
- **book-to-skill** — zamiana książek i dokumentów w skille.
- **Katalog 2,000+ unikalnych skilli** z Anthropic, OpenAI, NVIDIA, Microsoft, Cloudflare, Vercel, Hugging Face, AWS, Chrome DevTools, Blender i innych.
- **CLI** do wyszukiwania, instalacji i usuwania skilli w Claude Code, Codex, OpenCode, Cursor, Gemini, Copilot, Kiro, Qwen, Windsurf i portable `.agents`.
- **Rejestr skills.sh** — wyszukiwanie na żywo wśród ~9,900 opublikowanych skilli.

Wszystkie zdalne źródła są przypięte do konkretnych commitów w `sources.lock.json`. Skille vendored mają zachowane licencje. Repozytorium nie uruchamia kodu skilli — tylko je kopiuje lub podlinkowuje.

---

## What is inside

<!-- STATS:START -->
**2,344 skills** from **28 active sources**.

| Metric | Value |
|---|---:|
| Skills | 2,344 |
| Active sources | 28 |
| Vendored (offline) | 499 |
| Pinned / fetched | 1,845 |
| Skills with scripts | 501 |
| Skills with references | 948 |
| Indexed size | 203 MB |
| Catalog generated | 2026-12-25T00:28:28.535Z |

| Top sources | Skills |
|---|---:|
| NVIDIA Skills | 573 |
| OpenAI Plugins | 552 |
| Everything Claude Code (ECC) | 328 |
| Anthropic Knowledge Work Plugins | 256 |
| Microsoft Skills | 203 |
| Dremaus ops skills | 108 |
| Dremaus assistant skills | 54 |
| Corey Haines Marketing Skills | 53 |
| Blender Skills | 28 |
| Addy Osmani Agent Skills | 26 |
<!-- STATS:END -->

## Quick start

```bash
git clone https://github.com/Dremaus/Skill-Master.git
cd Skill-Master

# See what is available
node bin/skills.mjs stats
node bin/skills.mjs list --source ecc --limit 20
node bin/skills.mjs search pdf

# Install a single skill globally for Claude Code
node bin/skills.mjs install pdf --target claude

# Install the unslop skill into Codex / portable .agents
node bin/skills.mjs install unslop-anything --target codex

# Install every ECC skill into OpenCode (dry run first)
node bin/skills.mjs install --source ecc --target opencode --dry-run
node bin/skills.mjs install --source ecc --target opencode

# Install into the current project instead of globally
node bin/skills.mjs install --tag design --target cursor --project
```

Materialize a physical mega-tree (all selected skills, grouped by source):

```bash
node bin/skills.mjs export --out dist/skills
```

Remote sources are fetched lazily by `install` and `export`, or all at once:

```bash
npm run sync          # fetch every pinned upstream into .cache/sources
npm run index         # rebuild catalog/ from what is available
npm run validate      # check the catalog and vendored frontmatter
```

`npm run sync` clones with `--depth 1 --filter=blob:none` and sparse checkout, so the 254 MB REA repository only downloads its six skill folders, and the 115 MB OpenAI repository only downloads plugin skill trees.

## Commands

| Command | What it does |
|---|---|
| `list [query]` | List or filter skills. `--source`, `--tag`, `--search`, `--limit`, `--json`. |
| `search <query>` | Ranked search across IDs, names, descriptions and tags. |
| `info <id\|name>` | Show metadata and the exact install command. |
| `install [id...]` | Install selected skills. `--target`, `--project`, `--link`, `--force`, `--no-fetch`, `--source`, `--tag`, `--all`, `--limit`, `--dry-run`. |
| `export [id...]` | Copy every selected skill into a browsable `dist/skills/<source>/<name>` tree. `--out`, `--source`, `--tag`, `--limit`, `--force`. |
| `uninstall [id...]` | Remove managed skills. `--target`, `--project`, `--all`, `--source`. |
| `installed` | Show what this tool installed and where. |
| `sync` | Fetch or update pinned upstream sources. `--source`, `--locked`, `--refresh`. |
| `index` | Rebuild `catalog/` from available sources. |
| `validate` | Validate catalog integrity and vendored frontmatter. |
| `stats` | Totals, source counts, licenses, top tags. |
| `targets` | Show every supported harness root. |
| `registry <query>` | Search the live skills.sh registry (9,900+ skills). |
| `doctor` | Check Node, git, sources, catalog and target roots. |

Every command supports `--json` for scripting.

## Supported harnesses

| Target | Global root | Project root |
|---|---|---|
| `claude` | `~/.claude/skills` | `.claude/skills` |
| `codex` | `~/.agents/skills` | `.agents/skills` |
| `opencode` | `~/.config/opencode/skills` | `.opencode/skills` |
| `cursor` | `~/.cursor/skills` | `.cursor/skills` |
| `gemini` | `~/.gemini/skills` | `.gemini/skills` |
| `copilot` | `~/.copilot/skills` | `.github/skills` |
| `kiro` | `~/.kiro/skills` | `.kiro/skills` |
| `qwen` | `~/.qwen/skills` | `.qwen/skills` |
| `windsurf` | `~/.codeium/windsurf/skills` | `.windsurf/skills` |
| `agents` | `~/.agents/skills` | `.agents/skills` |
| `all` | every unique global root | every unique project root |

`--target all` installs to every unique root. Use `--dry-run` first; it can be a lot of copies.

## Sources

<!-- SOURCES:START -->
| Source | Skills | License | Mode | Upstream |
|---|---:|---|---|---|
| NVIDIA Skills | 573 | Apache-2.0 | pinned fetch | [nvidia](https://github.com/NVIDIA/skills) |
| OpenAI Plugins | 552 | NOASSERTION | pinned fetch | [openai](https://github.com/openai/plugins) |
| Everything Claude Code (ECC) | 328 | MIT | vendored | [ecc](https://github.com/affaan-m/ECC) |
| Anthropic Knowledge Work Plugins | 256 | Apache-2.0 | pinned fetch | [knowledge-work](https://github.com/anthropics/knowledge-work-plugins) |
| Microsoft Skills | 203 | MIT | pinned fetch | [microsoft](https://github.com/microsoft/skills) |
| Dremaus ops skills | 108 | MIT | vendored | [dremaus-ops](https://github.com/Dremaus/Skill-Master) |
| Dremaus assistant skills | 54 | MIT | vendored | [dremaus](https://github.com/Dremaus/Skill-Master) |
| Corey Haines Marketing Skills | 53 | MIT | pinned fetch | [marketingskills](https://github.com/coreyhaines31/marketingskills) |
| Blender Skills | 28 | MIT | pinned fetch | [blender-skills](https://github.com/el4cteo/blender-skills) |
| Addy Osmani Agent Skills | 26 | MIT | pinned fetch | [addyosmani](https://github.com/addyosmani/agent-skills) |
| Cloudflare Skills | 25 | Apache-2.0 | pinned fetch | [cloudflare](https://github.com/cloudflare/skills) |
| AWS CLI Agent Orchestrator | 21 | Apache-2.0 | pinned fetch | [aws-cao](https://github.com/awslabs/cli-agent-orchestrator) |
| Anthropic Skills | 19 | NOASSERTION | pinned fetch | [anthropic-skills](https://github.com/anthropics/skills) |
| Hugging Face Skills | 18 | Apache-2.0 | pinned fetch | [huggingface](https://github.com/huggingface/skills) |
| Plannotator | 16 | Apache-2.0 | pinned fetch | [plannotator](https://github.com/backnotprop/plannotator) |
| Superpowers | 15 | MIT | pinned fetch | [superpowers](https://github.com/obra/superpowers) |
| Home Assistant Core Skills | 9 | Apache-2.0 | pinned fetch | [home-assistant](https://github.com/home-assistant/core) |
| Vercel Agent Skills | 9 | NOASSERTION | pinned fetch | [vercel](https://github.com/vercel-labs/agent-skills) |
| Chrome DevTools MCP Skills | 8 | Apache-2.0 | pinned fetch | [chrome-devtools](https://github.com/ChromeDevTools/chrome-devtools-mcp) |
| Plannotator Effective HTML | 8 | MIT | pinned fetch | [effective-html](https://github.com/plannotator/effective-html) |
| REA - Reverse Engineer Anything | 6 | MIT | vendored | [rea](https://github.com/morluto/rea) |
| gstack careful and review | 2 | MIT | pinned fetch | [gstack](https://github.com/garrytan/gstack) |
| Plannotator Write Better | 2 | MIT | pinned fetch | [write-better](https://github.com/plannotator/write-better) |
| Anatomy | 1 | MIT | vendored | [anatomy](https://github.com/wheresryan22/anatomy) |
| book-to-skill | 1 | MIT | vendored | [book-to-skill](https://github.com/virgiliojr94/book-to-skill) |
| Graphify | 1 | Apache-2.0 | pinned fetch | [graphify](https://github.com/Graphify-Labs/graphify) |
| It — agent as an app | 1 | NOASSERTION | pinned fetch | [itcan-do](https://github.com/Aaryan-Kapoor/it) |
| unslop-anything | 1 | MIT | vendored | [unslop](https://github.com/erkamyaman/unslop-anything) |

_Counts are generated. Some sources are fetched only after `npm run sync`; run `npm run index` to refresh._
<!-- SOURCES:END -->

### Screenshot sources

The December 2026 screenshot feed added six real skill sources: **Graphify**, **Plannotator**, **Effective HTML**, **Write Better**, **It** and **Home Assistant Core** (37 skills). Tools from the same screenshots that do not ship a `SKILL.md` — Harness², FyroDB, Ghost Downloader 3 and Lighthouse-MD — are documented but deliberately not turned into fake skills.

See [docs/SCREENSHOT-SOURCES.md](docs/SCREENSHOT-SOURCES.md) for the full mapping and install commands.

### Retired or unavailable

- `cporter202/scraping-apis-for-dev` — the original “2,622 scraping APIs” repository now returns 404. It is kept as a disabled source entry so the provenance is not lost; no files are indexed.

### Vendored vs fetched

- **Vendored** sources are committed under `skills/` with their upstream license. They work offline immediately: ECC, REA, unslop-anything, Anatomy, book-to-skill.
- **Fetched** sources are cloned into `.cache/sources/<id>` from a commit pinned in `sources.lock.json`. Their files are **not** redistributed in this repository. This is intentional for repositories that do not declare a license (Anthropic Skills, Vercel Agent Skills, OpenAI Plugins) and keeps the git history small for large collections.
- `npm run sync` updates the working cache and `sources.lock.json`. Use `npm run sync -- --locked` to restore exactly the recorded commits.

## Live registry (skills.sh)

The skills.sh registry currently exposes **9,907** published skills through its search API. Skill Master keeps the local catalog fast and pinned, and uses the registry as a live overflow:

```bash
node bin/skills.mjs registry "react performance" --limit 10
node bin/skills.mjs registry pdf --json
```

Each result prints the official install command:

```bash
npx skills add <owner/repo> --skill <skill-name> -g
```

See [docs/REGISTRY.md](docs/REGISTRY.md).

## Export a browsable mega-tree

Installing into a harness root is the normal path. If you want one directory that contains every selected skill as a normal folder, use `export`:

```bash
# All available skills -> dist/skills/<source>/<skill>/
node bin/skills.mjs export --out dist/skills

# One source or tag
node bin/skills.mjs export --source nvidia --out D:\skill-archive\nvidia
node bin/skills.mjs export --tag design --out D:\skill-archive\design
```

`dist/` is gitignored. The export is a snapshot; re-run it after `npm run sync` to refresh. Use `--force` to replace an existing export.

## Security model

Skills are instructions **and sometimes executable code**. Installing a skill does not execute it, but your agent may run its scripts later.

- Review `SKILL.md` and any `scripts/` before installing from an unfamiliar source.
- The installer only copies or links files; it never runs a skill's code.
- Remote checkouts are shallow, sparse and pinned to a commit in `sources.lock.json`.
- `--no-fetch` prevents the installer from contacting the network.
- `--force` replaces unmanaged directories; without it, the installer refuses to overwrite them.
- Treat third-party skill text as untrusted content. Prompt injection can be embedded in a skill just like in a web page.
- Repositories with no declared license are fetched for local use only and are not redistributed here.

See [SECURITY.md](SECURITY.md).

## Repository layout

```text
skill-master/
├─ bin/skills.mjs          CLI entry point
├─ lib/                    catalog, sync, install, validate, registry
├─ skills/                 vendored skills (ECC, REA, unslop, Anatomy, book-to-skill)
├─ catalog/               generated: skills.json, sources.json, stats.json, CATALOG.md
├─ sources.json            source manifest (URL, ref, license, sparse paths, tags)
├─ sources.lock.json       pinned commits (generated by npm run sync)
├─ scripts/                sync, index, validate, readme
├─ tests/                  node:test suite
└─ docs/                   architecture, adding sources, targets, registry
```

## Adding a source

1. Add an entry to `sources.json` with `id`, `repo`, `ref`, `license`, `sparse` patterns and `tags`.
2. Run `npm run sync -- --source <id>`.
3. Run `npm run index`, then `npm run validate`.
4. Commit `sources.json`, `sources.lock.json` and the regenerated `catalog/`.

See [docs/ADDING-SOURCES.md](docs/ADDING-SOURCES.md).

## About the “141,000 skills” claim

A viral post claimed a single repository contains 141,000 agent skills. What actually happened is that a popular skills repository passed ~141,000 GitHub **stars**. The largest live directory, skills.sh, reports **9,907 published skills**, and this repo indexes **2,000+** unique, installable skills with real `SKILL.md` files. The catalog counts files, not stars. See [docs/WHY-NOT-141K.md](docs/WHY-NOT-141K.md).

## Credits

Skill Master is a catalog and installer, not the author of the bundled skills. Every source keeps its own license and attribution. See [NOTICE.md](NOTICE.md).

Built by [Dremaus](https://github.com/Dremaus). Original tooling is MIT licensed.
