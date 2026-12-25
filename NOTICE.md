# NOTICE

Skill Master is a catalog and installer. The skills under `skills/` and the repositories fetched by `npm run sync` are the work of their respective authors. This file records provenance and licenses.

## Vendored sources

These files are committed in this repository.

| Source | Upstream | Commit | License | Vendored path |
|---|---|---|---|---|
| Everything Claude Code (ECC) | https://github.com/affaan-m/ECC | `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` | MIT | `skills/ecc/` |
| REA | https://github.com/morluto/rea | `e0a152291174991fc34da9e32a310f213415877b` | MIT | `skills/rea/` |
| unslop-anything | https://github.com/erkamyaman/unslop-anything | `37c3e7987f54e4b4abb52f45e072aace97e76f0b` | MIT | `skills/unslop-anything/` |
| Anatomy | https://github.com/wheresryan22/anatomy | `1482e8469b0a9e0d8cc18ea2740a01423d29ae80` | MIT | `skills/anatomy/` |
| book-to-skill | https://github.com/virgiliojr94/book-to-skill | `b4af10bce50fdbcc996e02a7e86c6b3c39e0a6d2` | MIT | `skills/book-to-skill/` |

Each vendored source keeps its upstream `LICENSE` file. The MIT license text is reproduced there. No endorsement by the upstream authors is implied.

## Fetched sources

These repositories are cloned into `.cache/sources/` at the commit recorded in `sources.lock.json`. Their files are not redistributed in this repository.

| Source | Upstream | License | Notes |
|---|---|---|---|
| Anthropic Skills | https://github.com/anthropics/skills | NOASSERTION | No LICENSE file detected. Local fetch only. |
| Anthropic Knowledge Work Plugins | https://github.com/anthropics/knowledge-work-plugins | Apache-2.0 | |
| Vercel Agent Skills | https://github.com/vercel-labs/agent-skills | NOASSERTION | No LICENSE file detected. Local fetch only. |
| Hugging Face Skills | https://github.com/huggingface/skills | Apache-2.0 | |
| OpenAI Plugins | https://github.com/openai/plugins | NOASSERTION | No LICENSE file detected. Local fetch only. |
| NVIDIA Skills | https://github.com/NVIDIA/skills | Apache-2.0 | |
| Cloudflare Skills | https://github.com/cloudflare/skills | Apache-2.0 | |
| Microsoft Skills | https://github.com/microsoft/skills | MIT | |
| AWS CLI Agent Orchestrator | https://github.com/awslabs/cli-agent-orchestrator | Apache-2.0 | |
| Chrome DevTools MCP | https://github.com/ChromeDevTools/chrome-devtools-mcp | Apache-2.0 | |
| Graphify | https://github.com/Graphify-Labs/graphify | Apache-2.0 | |
| Plannotator | https://github.com/backnotprop/plannotator | Apache-2.0 | |
| Plannotator Effective HTML | https://github.com/plannotator/effective-html | MIT | |
| Plannotator Write Better | https://github.com/plannotator/write-better | MIT | |
| It (itcan.do) | https://github.com/Aaryan-Kapoor/it | NOASSERTION | Source-available; local fetch only, not redistributed. |
| Home Assistant Core | https://github.com/home-assistant/core | Apache-2.0 | |
| Superpowers | https://github.com/obra/superpowers | MIT | |
| Blender Skills | https://github.com/el4cteo/blender-skills | MIT | |
| Addy Osmani Agent Skills | https://github.com/addyosmani/agent-skills | MIT | LICENSE verified at pinned commit `702dac3bb2282d8c88c003acb15070e21331cd08`. |
| Corey Haines Marketing Skills | https://github.com/coreyhaines31/marketingskills | MIT | LICENSE verified at pinned commit `52e78c716af775e50b80f72025413872aa0b09b5`. Includes per-skill `references/` directories. |
| gstack careful and review | https://github.com/garrytan/gstack | MIT | LICENSE verified at pinned commit `5611d0e8462d4458d7eb7e8c04a7bace20eefe23`. Sparse checkout is limited to `careful/SKILL.md` and `review/**`; scripts and hooks are excluded. |
| Scraping APIs for Developers | https://github.com/cporter202/scraping-apis-for-dev | NOASSERTION | Repository no longer publicly reachable; disabled. |

## Live registry

The `registry` command queries `https://skills.sh` and prints metadata and install commands. It does not copy or redistribute registry content.

## Skill Master tooling

The original code in `bin/`, `lib/`, `scripts/`, `tests/` and the documentation are MIT licensed. See [LICENSE](LICENSE). That MIT license does not cover the third-party skills under `skills/` or repositories fetched by `npm run sync`; those retain their own licenses listed above.
