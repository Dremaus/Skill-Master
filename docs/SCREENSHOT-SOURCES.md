# Screenshot sources

This page maps the September–December 2026 screenshot feed to the Skill Master catalog. Only repositories that actually ship a `SKILL.md` (or an equivalent skill file) were added as skill sources. Tools without agent skills are documented, not turned into fake entries.

## Added as skill sources

| Screenshot subject | Repository | License | Skills added | Install |
|---|---|---|---:|---|
| **Graphify** | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Apache-2.0 | 1 | `node bin/skills.mjs install graphify/graphify --target claude` |
| **Plannotator** | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | Apache-2.0 | 16 | `node bin/skills.mjs install --source plannotator --target claude` |
| **Effective HTML** | [plannotator/effective-html](https://github.com/plannotator/effective-html) | MIT | 8 | `node bin/skills.mjs install --source effective-html --target claude` |
| **Write Better** | [plannotator/write-better](https://github.com/plannotator/write-better) | MIT | 2 | `node bin/skills.mjs install --source write-better --target claude` |
| **It** | [Aaryan-Kapoor/it](https://github.com/Aaryan-Kapoor/it) | source-available | 1 | `node bin/skills.mjs install itcan-do/skill --target claude` |
| **Home Assistant** | [home-assistant/core](https://github.com/home-assistant/core) | Apache-2.0 | 9 | `node bin/skills.mjs install --source home-assistant --target claude` |

### What each brings

- **Graphify** — turns a repository, docs, SQL schemas and PDFs into a queryable knowledge graph. The skill prefers `graphify-out/` graph queries over broad file searches. The upstream CLI is installed separately with `uv tool install graphifyy` (double `y`).
- **Plannotator** — plan review, annotation, code review and feedback loops. The source includes the canonical core skills plus Kiro, Qwen and Claude variants; identical variants are deduplicated by name and description.
- **Effective HTML** — HTML artifacts, wireframes, prototypes, plans, diagrams and one-pagers. Useful for agents that need to produce a real review surface rather than a chat answer.
- **Write Better** — clear natural prose (`write-better`) and ASD-STE100 Simplified Technical English (`asd-ste100`).
- **It** — puts a live, interactive page on a phone, laptop or TV and sends taps/edits back to the agent. Source-available, so Skill Master fetches it locally and does not redistribute its files.
- **Home Assistant Core** — the project’s own internal skills for integration knowledge, custom integration sources, dependency bumps, deprecations, PR review, merge queue, comment audits and quality-scale verification.

## Documented, but no skill added

These are real projects from the screenshots, but they do not ship an agent skill in the repository. Adding a hand-written skill for a whole product would be a new artifact, not a discovered skill, so they are intentionally left out of the catalog.

| Subject | Link | Why no skill |
|---|---|---|
| **Harness²** | [google-research/harness2](https://github.com/google-research/harness2) | Research framework for recursive harness optimization. No `SKILL.md`; it is a Python benchmark/lab, not an installable agent skill. |
| **FyroDB** | [Rana718/FyroDB](https://github.com/Rana718/FyroDB) | Redis-compatible in-memory database written in Rust. No `SKILL.md`; license is `Other`/source-available. |
| **Ghost Downloader 3** | [XiaoYouChR/Ghost-Downloader-3](https://github.com/XiaoYouChR/Ghost-Downloader-3) | Desktop downloader (GPL-3.0). No `SKILL.md`; UI-first application rather than an agent skill. |
| **Lighthouse-MD** | [lighthouse-md.com](https://lighthouse-md.com/) | Web app/Chrome extension that turns a Lighthouse audit into a `CLAUDE.md` fix brief. No public `SKILL.md`; use the existing Chrome DevTools / web-performance skills for the agent side. |

## Counts

The six added sources contribute **37 unique skills**:

- Plannotator 16
- Home Assistant 9
- Effective HTML 8
- Write Better 2
- Graphify 1
- It 1

The catalog total is recorded in `catalog/stats.json` and regenerated with `npm run index`.
