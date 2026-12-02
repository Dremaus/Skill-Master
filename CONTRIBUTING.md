# Contributing

Thanks for improving Skill Master.

## Ground rules

- Do not commit repositories that have no declared license. Add them as fetched sources instead.
- Keep source IDs stable; they are part of every catalog ID.
- Prefer sparse checkout patterns over full clones.
- Do not run third-party skill scripts while preparing a source.
- Keep the catalog generated. Do not hand-edit `catalog/skills.json`.

## Workflow

```bash
npm test
npm run sync -- --source <id>
npm run index
npm run validate
npm run readme
git diff
```

Commit `sources.json`, `sources.lock.json`, `catalog/*` and `README.md` together when adding or updating a source.

## Adding a skill

Skills are discovered from upstream folders. If you are adding a brand-new local skill, put it under `skills/<source-id>/<skill-name>/SKILL.md` and add a vendor source entry. For a one-off skill that is not a collection, create a small source folder with a `sources.json` entry and vendor it.

Frontmatter requirements:

```yaml
---
name: lowercase-kebab-case
description: What it does and when to use it.
license: MIT
---
```

## Pull request checklist

- [ ] `npm test` passes
- [ ] `npm run validate` has 0 errors
- [ ] New source has a license and an upstream link
- [ ] No secrets, tokens, or absolute local paths
- [ ] `catalog/` and `README.md` regenerated
- [ ] Security implications reviewed (scripts, network calls, prompt injection)
