---
name: eol-rewrite-guard
description: "Detect and undo commits where files changed only by line endings (CRLF/LF), which create huge diffs and conflicts, typically after changing core.autocrlf or editing with tools that rewrite newlines. Use when a diff shows every line changed, a PR has thousands of changed lines for a small fix, or before committing on Windows. Includes a checker against a base revision."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Guarding against whole-file line-ending rewrites

If a file differs from the base only by EOL, your change did not touch it; restore it.

## When to use

- A small edit produced a whole-file diff.
- Before committing in a Windows checkout.

## Procedure

1. Keep the repository's line-ending policy (`.gitattributes`, `core.autocrlf`); do not change global settings to "fix" one file.
2. Run `node scripts/eol-diff-guard.mjs <base>`; it lists files whose working-tree content equals the base after newline normalization (pure EOL rewrites) and files whose EOL style changed.
3. Restore pure rewrites with `git checkout <base> -- <file>`; re-apply real edits with an EOL-preserving tool.
4. When editing programmatically, preserve the file's existing newline style (read bytes, detect `\r\n`, write back the same).
5. If you already committed a rewrite, soft-reset and recommit only real changes.

## Scripts

- `scripts/eol-diff-guard.mjs`: compares changed files with a base revision and flags files whose diff is only line endings or whose EOL style changed.

## Pitfalls

- Setting `core.autocrlf=false` in a repo that relied on true: every touched file flips to CRLF.
- Python `open(..., "w")` on Windows writes CRLF unless `newline` is set.

## Verification

- Checker reports nothing; `git diff --stat` matches the intended size.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once. A changed autocrlf setting once produced repo-wide CRLF commits in two repositories.
