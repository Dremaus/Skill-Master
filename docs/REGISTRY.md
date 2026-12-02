# Live registry: skills.sh

The local catalog is intentionally curated and pinned. When you need something outside it, Skill Master can search the live **skills.sh** directory.

At the time of writing, skills.sh reports **9,907 published skills** and **1.6M+ all-time installs**. Its search API returns up to 100 ranked results per query.

## Usage

```bash
node bin/skills.mjs registry "react performance"
node bin/skills.mjs registry pdf --limit 5
node bin/skills.mjs registry unslop --json
```

Output:

```text
skills.sh: 100 result(s) for "react performance"

 1. vercel-labs/agent-skills/vercel-react-best-practices
    installs: 951,544
    npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -g
```

The command only prints the official install command. It does not execute `npx`, install packages or run third-party code.

## API and caching

- Endpoint: `https://skills.sh/api/search?q=<query>`
- Response: `{ query, skills: [...], count, duration_ms }`
- Cache: `.cache/registry/<query>.json`, one hour TTL
- `--refresh` bypasses the cache

The registry command is read-only and safe to use in scripts with `--json`.

## Local catalog vs registry

| | Local catalog | skills.sh registry |
|---|---|---|
| Source of truth | Pinned git commits in `sources.lock.json` | Live service |
| Offline | Yes, after sync | No |
| Count | 1,900+ | 9,900+ |
| Install path | Built-in installer | Official `npx skills` CLI |
| Review level | Full source folders in `.cache` or `skills/` | Search metadata only |

Use the local catalog when you want reproducibility and a reviewed snapshot. Use the registry to discover something new, then add its repository to `sources.json` if it becomes part of your standard stack.
