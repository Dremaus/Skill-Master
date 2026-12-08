---
name: crlf-shell-scripts-on-linux
description: "Prevent and repair Windows line endings in shell scripts, env files, Dockerfiles and config lists deployed from a Windows machine to Linux, which cause \"$'\\r': command not found\", broken variables and silently wrong values. Use when a script fails on the server with \\r errors, a config value has a trailing carriage return, or before uploading files from Windows. Includes a checker/fixer."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# CRLF in scripts and configs deployed to Linux

Fix it in the repository (.gitattributes), check before upload, and verify by hash on the server.

## When to use

- Files are edited on Windows and run on Linux.
- A value read from a file has an invisible trailing character.

## Procedure

1. Add `.gitattributes` rules: `*.sh text eol=lf`, plus env/config list patterns.
2. Check before upload: `node scripts/check-eol.mjs <dir>` lists text files with CRLF among .sh, .env, Dockerfile, .conf, .yml; `--fix` converts them to LF.
3. In scripts that read lists, strip CR defensively: `tr -d '\r' < list.conf`.
4. After upload, compare `sha256sum` on the server with the local LF version.
5. Never "fix" files on the server with sed through PowerShell quoting; re-upload clean files.

## Scripts

- `scripts/check-eol.mjs`: reports (and with --fix converts) CRLF line endings in shell, env, Docker and config files.

## Pitfalls

- `git archive` exports with the repository attributes; files not covered by rules may keep CRLF.
- A sed command mangled by quoting can delete real characters (for example a trailing "r").

## Verification

- Checker clean; hashes match after upload; script runs.

## Origin

Distilled from operating a small Docker Compose server and a VPS, where these mistakes happened at least once. A forwards configuration exported from Windows carried CR characters, and a quoted sed through PowerShell removed a real letter.
