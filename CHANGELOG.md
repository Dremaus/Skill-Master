# Changelog

## 1.4.0 — 2026-12-25

- Added `addyosmani/agent-skills` (26 skills): planning, specs, TDD, code review, debugging, performance, accessibility, security, CI/CD, documentation and shipping.
- Added `coreyhaines31/marketingskills` (53 skills): SEO, AI SEO, CRO, copywriting, ads, analytics, onboarding, pricing, ASO and growth, including per-skill `references/` directories.
- Added `garrytan/gstack` (2 skills: `careful` and `review`) with sparse checkout limited to `careful/SKILL.md` and `review/**`; gstack scripts and hooks are not fetched.
- Verified the MIT `LICENSE` file for all three sources at the pinned commits and recorded them in `NOTICE.md`.
- Added an opt-in `prefixCollisions` source option; 5 colliding install names are prefixed with their source ID (`addyosmani-test-driven-development`, `marketingskills-content-strategy`, `marketingskills-customer-research`, `marketingskills-onboarding`, `marketingskills-seo-audit`).
- Catalog is now 2,344 skills from 28 active sources. Refreshing the catalog at the existing pinned commits also picked up 45 upstream skills added since the previous index.

## 1.3.0 — 2026-12-02

- Added `el4cteo/blender-skills` (28 skills): modeling, sculpting, retopology, UVs, rigging, animation, clothing, hair, materials, lighting, rendering, geometry nodes, simulation, asset QA and game export pipelines.
- Catalog is now 2,016 unique skills from 23 active sources.

## 1.2.0 — 2026-12-02

- Added `obra/superpowers` (15 skills): brainstorming, writing and executing plans, dispatching parallel agents, subagent-driven development, TDD, systematic debugging, code review, worktrees, verification and skill authoring.
- Catalog is now 1,988 unique skills from 22 active sources.

## 1.1.0 — 2026-12-02

- Added screenshot-discovered sources: Graphify (1), Plannotator (16), Effective HTML (8), Write Better (2), It (1) and Home Assistant Core (9).
- Catalog is now 1,973 unique skills from 21 active sources.
- Documented the screenshot tools that do not ship a `SKILL.md`: Harness², FyroDB, Ghost Downloader 3 and Lighthouse-MD.

## 1.0.0 — 2026-12-02

- Initial Skill Master release.
- Vendored core: ECC (328), REA (6), unslop-anything, Anatomy, book-to-skill.
- Pinned source adapters for Anthropic Skills, Anthropic Knowledge Work, Vercel, Hugging Face, OpenAI, NVIDIA, Cloudflare, Microsoft, AWS CAO and Chrome DevTools.
- Zero-dependency CLI: list, search, info, install, uninstall, installed, sync, index, validate, stats, targets, registry, doctor.
- Install targets for Claude Code, Codex/.agents, OpenCode, Cursor, Gemini, Copilot, Kiro, Qwen, Windsurf and portable agents.
- Live skills.sh registry search.
- Generated catalog, source lock file, validation and test suite.
