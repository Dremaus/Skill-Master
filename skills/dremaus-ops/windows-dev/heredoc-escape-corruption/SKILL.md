---
name: heredoc-escape-corruption
description: "Stop backslashes, \\r, \\b, \\t and quotes from being mangled when code is written through bash heredocs, python -c, sed or PowerShell strings, and detect the damage with a control-character scanner. Use when an edit script \"unexpected EOF while looking for matching quote\", a regex lost its backslashes, a file suddenly contains a literal carriage return or backspace, or tests fail after a scripted edit."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Avoiding escape corruption when generating code from the shell

Write code with a file-writing tool or a script file, never through nested shell quoting; then scan for control characters.

## When to use

- Generating or patching source files from the shell.
- A scripted edit produced broken regexes or strange characters.

## Procedure

1. Prefer the editor or file-writing tool for code. If you must script, write the script to a file first and run it (`python edit.py`), instead of `python - <<EOF` inside bash inside PowerShell.
2. In Python, use raw strings for regexes and build a backslash with `chr(92)` when a string passes through several layers.
3. Never use `sed` to edit regexes or Windows paths.
4. After editing, run `node scripts/find-control-chars.mjs <files>`; it reports NUL, backspace, form feed, vertical tab, ESC and stray CR in LF files.
5. Run the formatter and tests; then `git diff` and read the changed lines.

## Scripts

- `scripts/find-control-chars.mjs`: reports control characters (NUL, BS, VT, FF, ESC, stray CR) in text files, with file:line:column.

## Pitfalls

- A patch script that raises after truncating the file: compute the new content first, write once at the end.
- Assertions in patch scripts that fail on CRLF files.

## Verification

- Scanner clean, formatter clean, tests pass.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once. Typical damage: \b turned into a backspace inside a regex, \r became a literal CR, and heredocs with apostrophes never terminated.
