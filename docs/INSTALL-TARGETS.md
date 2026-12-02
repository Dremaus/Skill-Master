# Install targets

Skill Master copies or links one skill folder per directory. A target is simply a root directory plus a scope.

| Target | Harness | Global | Project |
|---|---|---|---|
| `claude` | Claude Code | `~/.claude/skills` | `.claude/skills` |
| `codex` | Codex, Antigravity, MiniMax | `~/.agents/skills` | `.agents/skills` |
| `opencode` | OpenCode | `~/.config/opencode/skills` | `.opencode/skills` |
| `cursor` | Cursor | `~/.cursor/skills` | `.cursor/skills` |
| `gemini` | Gemini CLI | `~/.gemini/skills` | `.gemini/skills` |
| `copilot` | GitHub Copilot CLI | `~/.copilot/skills` | `.github/skills` |
| `kiro` | Kiro | `~/.kiro/skills` | `.kiro/skills` |
| `qwen` | Qwen Code | `~/.qwen/skills` | `.qwen/skills` |
| `windsurf` | Windsurf | `~/.codeium/windsurf/skills` | `.windsurf/skills` |
| `agents` | Portable `.agents` | `~/.agents/skills` | `.agents/skills` |

`codex` and `agents` intentionally share a root. `--target all` deduplicates roots so a skill is not copied twice into the same directory.

Harness versions change their discovery rules. The roots above follow the conventions documented by the projects and by the skills.sh/Anatomy installers. If a harness stops finding a skill, check its current docs before changing the path.

## Copy vs link

Default is copy:

```bash
node bin/skills.mjs install pdf --target claude
```

Use `--link` to create a junction (Windows) or symlink (POSIX) back to the source folder:

```bash
node bin/skills.mjs install pdf --target claude --link
```

Linking is faster and picks up upstream edits immediately. Copying is more portable and survives deleting `.cache/`. On Windows, junction creation does not require administrator rights; symlinks might.

## Manifest

Every target root gets `.skill-master.json`:

```json
{
  "version": 1,
  "managedBy": "skill-master",
  "skills": {
    "ecc/security-review": {
      "name": "security-review",
      "path": "security-review",
      "source": "ecc",
      "hash": "…",
      "mode": "copy",
      "installedAt": "…"
    }
  }
}
```

`uninstall` only removes folders listed there. A skill that was installed by another tool is treated as unmanaged.

## Collisions

Two sources can publish a skill with the same `name` (for example `pdf`). The installer:

1. Installs the first one normally.
2. Detects the second one through the manifest.
3. Refuses to overwrite it unless `--force` is used.
4. During bulk installs (`--source`, `--tag`, `--all`), skips the conflict and reports it.

To keep both, install them into different targets or rename the folder manually and update the manifest.

## Bulk installs

```bash
# Every ECC skill, project-scoped for Claude Code
node bin/skills.mjs install --source ecc --target claude --project

# Every design-related skill into every unique harness root
node bin/skills.mjs install --tag design --target all --dry-run

# First 10 skills from a source
node bin/skills.mjs install --source nvidia --limit 10 --target codex
```

Always use `--dry-run` before `--target all` or `--all`.

## Removing

```bash
node bin/skills.mjs uninstall pdf --target claude
node bin/skills.mjs uninstall --source ecc --target opencode --project
node bin/skills.mjs uninstall --all --target codex --dry-run
```

Removal is manifest-driven. An unknown directory is left alone.
