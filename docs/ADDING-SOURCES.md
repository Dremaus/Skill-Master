# Adding a source

## Before you add it

The upstream repository must contain at least one `SKILL.md` file with YAML frontmatter:

```markdown
---
name: my-skill
description: What the skill does and when an agent should use it.
license: MIT
---

# My Skill

Instructions…
```

A missing `name` or `description` is a warning, not a hard failure, but the catalog will be less useful.

Check the license first:

- MIT, Apache-2.0, BSD, ISC and similar permissive licenses can be fetched; they can also be vendored with attribution.
- `NOASSERTION` means the repository has no detected LICENSE file. Fetch it for local use, but do not commit its files to this repository.
- Never add a proprietary source as vendored content.

## Add a remote source

Append an entry to `sources.json`:

```json
{
  "id": "example-skills",
  "name": "Example Skills",
  "description": "One line about the collection.",
  "homepage": "https://github.com/example/skills",
  "repo": "https://github.com/example/skills.git",
  "ref": "main",
  "license": "MIT",
  "licenseUrl": "https://github.com/example/skills/blob/main/LICENSE",
  "sparse": ["skills/**"],
  "tags": ["example"],
  "enabled": true
}
```

Then:

```bash
npm run sync -- --source example-skills
npm run index
npm run validate
```

Commit:

- `sources.json`
- `sources.lock.json`
- `catalog/skills.json`
- `catalog/sources.json`
- `catalog/stats.json`
- `catalog/warnings.json`
- `catalog/CATALOG.md`
- `README.md` if `npm run readme` changed the stats tables

## Sparse patterns

Use the narrowest patterns that still contain every skill:

| Layout | Pattern |
|---|---|
| `skills/<name>/SKILL.md` | `skills/**` |
| `plugins/<plugin>/skills/<name>/SKILL.md` | `plugins/*/skills/**` |
| `domain/skills/<name>/SKILL.md` | `*/skills/**` |
| `.github/plugins/<plugin>/skills/<name>/SKILL.md` | `.github/plugins/*/skills/**` |
| `.agents/skills/<name>/SKILL.md` | `.agents/skills/**` |

Patterns are passed to `git sparse-checkout set --no-cone`, so `*` matches within one path segment and `**` matches recursively.

Do not add `--filter=blob:none` or `--depth` to `sources.json`; the sync layer always applies both.

## Excluding test fixtures

Some repositories keep fixture skills under `test/` or `tests/`. Add:

```json
"excludeDirs": ["test", "tests", "fixtures", "__tests__"]
```

The indexer skips those directory names at any depth.

## Name collisions across sources

If a new source has skill names that already exist in another source, set `"prefixCollisions": true` on the source entry. The indexer keeps the earlier source's install name and prefixes colliding skills with the new source ID (for example `marketingskills-seo-audit`). Catalog IDs stay source-scoped.

## Add a vendored source

Vendoring makes a source work offline and ships its files in git. Only do this for small, permissively licensed collections.

1. Copy the skill folders under `skills/<id>/` (one folder per skill).
2. Add `"vendorPath": "skills/<id>"` to the source entry.
3. Keep the upstream `LICENSE` next to the skills.
4. Update `NOTICE.md` with the source, commit and license.
5. Run `npm run index && npm run validate`.

The current vendored set is ECC, REA, unslop-anything, Anatomy and book-to-skill.

## Refresh a vendored source

Use the upstream repository, not the installed copy:

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/affaan-m/ECC.git .cache/vendor/ecc
git -C .cache/vendor/ecc sparse-checkout set --no-cone 'skills/**'
```

Copy the relevant folder into `skills/<id>/`, update the commit in `NOTICE.md`, then re-index. The `npm run vendor` script documents the same procedure for repeatable refreshes.

## Source IDs

- lowercase
- alphanumeric and hyphens
- stable forever, because catalog IDs start with it
- short enough to read in `node bin/skills.mjs list`

Good: `ecc`, `rea`, `knowledge-work`, `chrome-devtools`.
Bad: `My Skills`, `anthropics_skills_v2`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `source … produced no skills` | Check `sparse` patterns and `excludeDirs`. |
| Skill appears twice | Two `SKILL.md` files under the same relative path. Use a narrower source or add `excludePaths`. |
| 404 / clone fails | The repository may be private or deleted. Mark it `"status": "unavailable"`. |
| Git says paths are not in the sparse checkout | Re-run `git -C .cache/sources/<id> sparse-checkout set --no-cone <patterns>`. |
| Windows path too long | Enable long paths in Git (`git config --global core.longpaths true`). |
