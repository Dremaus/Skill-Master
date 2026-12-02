# Architecture

Skill Master has one job: turn many upstream skill repositories into one reproducible catalog, then install any subset into the right directory for a harness.

```text
sources.json
    │
    ├── vendored sources ──► skills/<source>/...        (committed)
    │
    └── remote sources ────► .cache/sources/<id>/...    (gitignored)
                                   │
                                   ▼
                          lib/indexer.mjs
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
      catalog/skills.json   catalog/sources.json   catalog/stats.json
              │
              ▼
      lib/installer.mjs ──► ~/.claude/skills/<name>
                        ──► .agents/skills/<name>
                        ──► .opencode/skills/<name>
                        ──► ...
```

## Source manifest

`sources.json` is the only hand-maintained registry. Each entry declares:

| Field | Meaning |
|---|---|
| `id` | Stable lowercase identifier used in catalog IDs and cache paths. |
| `repo` | Git clone URL. |
| `ref` | Branch or tag to follow. |
| `license` | SPDX identifier, or `NOASSERTION` when upstream has no LICENSE file. |
| `sparse` | Non-cone sparse-checkout patterns. This is what keeps huge repos small. |
| `excludeDirs` | Directory names the indexer must not descend into (for example `test`). |
| `vendorPath` | If set, the source is committed under this path instead of fetched. |
| `tags` | A small set of source-level tags. Content tags are inferred separately. |

Remote sources are pinned in `sources.lock.json` after every successful sync:

```json
{
  "sources": {
    "nvidia": {
      "repo": "https://github.com/NVIDIA/skills.git",
      "ref": "main",
      "commit": "…40 hex…",
      "syncedAt": "2026-12-02T…",
      "license": "Apache-2.0"
    }
  }
}
```

`sync --locked` restores the recorded commit. Without `--locked`, a normal sync follows `ref` and updates the lock.

## Discovery

The indexer walks each available source and finds every file named `SKILL.md` (case-insensitive), skipping `.git`, `node_modules`, virtualenvs, build output and source-specific excluded directories.

A skill folder is the directory containing `SKILL.md`. Its catalog ID is derived from the path relative to the source root:

| Upstream path | Catalog ID |
|---|---|
| `skills/pdf` | `anthropic-skills/pdf` |
| `sales/skills/account-planning` | `knowledge-work/sales/account-planning` |
| `plugins/adobe/skills/adobe-batch-edit-photos` | `openai/adobe/adobe-batch-edit-photos` |
| `plugins/nvidia-doca/skills/doca-aes-gcm` | `nvidia/nvidia-doca/doca-aes-gcm` |
| `.github/plugins/aks-skills/skills/aks-cost-optimization` | `microsoft/aks-skills/aks-cost-optimization` |
| `.agents/skills/reverse-engineer-anything` | `rea/reverse-engineer-anything` |

The path segments `skills`, `plugins`, `.github` and `agent-plugin` are removed for readability. If two skills would collide, a short path hash is appended.

## Catalog schema

`catalog/skills.json` is an array sorted by ID. Each entry contains:

- `id`, `name`, `installName`
- `description` (truncated to 1,200 characters)
- `source`, `sourceName`, `sourceRoot`, `path`, `skillFile`
- `hash` (SHA-256 of `SKILL.md`)
- `license`, `version`, `tags`
- `fileCount`, `sizeBytes`
- `hasScripts`, `hasReferences`, `hasAssets`, `hasExamples`
- selected frontmatter fields (`compatibility`, `allowedTools`, `metadata`)

`catalog/CATALOG.md` is a human-readable rendering. `catalog/warnings.json` records missing names, malformed frontmatter and other non-fatal issues.

## Installer

The installer resolves each catalog entry to `repoRoot/sourceRoot/path`, then copies or links that folder to `<target-root>/<installName>`.

- A per-root manifest, `.skill-master.json`, records exactly which skills this tool owns.
- Unmanaged directories are never overwritten without `--force`.
- Name collisions between sources are detected through the manifest.
- `--link` creates a directory junction on Windows and a symlink on POSIX; it falls back to copying when the OS refuses.
- `uninstall` only removes paths recorded in the manifest.

## Determinism

- Remote sources are shallow, sparse and pinned.
- The catalog is a plain JSON artifact, diffable in git.
- Each `SKILL.md` has a content hash, so drift is detectable.
- `npm run validate` re-parses vendored skills and checks hashes.
- Tests use temporary fixtures and never touch a real harness root.

## What this repository does not do

- It does not execute a skill's scripts.
- It does not resolve MCP servers, plugin commands or agent definitions outside the skill folder.
- It does not silently update a source. Updates happen through `sync` and are visible in the lock file.
- It does not vendor repositories without a declared license.
