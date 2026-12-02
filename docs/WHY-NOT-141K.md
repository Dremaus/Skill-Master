# Why “141,000 skills” is not 141,000 skills

A viral social post said a single GitHub repository contains “over 141,000 agent skills”. That number came from GitHub **stars**, not from a count of `SKILL.md` files. Stars measure attention; they do not measure installable content.

## Real numbers

- **skills.sh**, the largest live agent-skills directory, reported **9,907 published skills** when this catalog was generated. Its API returns up to 100 ranked results per search.
- **This repository** indexes **1,988** unique skills with an actual `SKILL.md`, discovered by walking pinned upstream repositories.
- The biggest single source here is **OpenAI/plugins** with 536 skills, followed by **NVIDIA/skills** with 510 and **ECC** with 328.

Every count in this repository is derived from files on disk. `catalog/stats.json` records the totals and per-source counts; `catalog/skills.json` contains one entry per `SKILL.md`. You can reproduce the count:

```bash
npm run index
node bin/skills.mjs stats
```

## Why not index 141,000?

Three reasons:

1. **Most of the number was never skills.** It was a star count.
2. **Duplicates dominate large directories.** Forks of `superpowers`, `agent-browser` and similar packs appear dozens of times in registry search results. Counting every fork as a unique skill inflates the number without adding capability.
3. **Quality and installability matter more than count.** A skill that cannot be resolved to a real folder, has no frontmatter, or points at a deleted repository is not useful. This catalog only includes skills that resolve to a real `SKILL.md` under a pinned commit.

## What “all possible skills” means here

Skill Master gives you three layers:

- **Vendored core** — 337 skills that work offline: ECC, REA, unslop-anything, Anatomy and book-to-skill.
- **Pinned catalog** — 1,651 fetched skills from 17 upstream repositories, reproducible through `sources.lock.json`.
- **Live registry** — 9,900+ searchable skills through skills.sh, with the official install command.

That is broader than a single dump of files, because it stays updateable, license-aware and installable across harnesses.
