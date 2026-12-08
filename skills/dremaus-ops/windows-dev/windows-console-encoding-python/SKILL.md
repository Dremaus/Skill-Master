---
name: windows-console-encoding-python
description: "Fix UnicodeEncodeError on cp1250/cp1252 consoles, BOM issues in executed scripts, Polish characters getting mangled, and python -I hiding user-installed packages. Use when Python prints \"UnicodeEncodeError: charmap codec\", a script with Polish text breaks on Windows, `No module named pymupdf` only with -I, or exec of a file fails because of a BOM."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Python output and encodings on a Windows console

Set UTF-8 for I/O explicitly, read with utf-8-sig when a BOM may exist, and know what -I disables.

## When to use

- Running Python tools on Windows that print non-ASCII text.
- Installed packages are not found in some invocations.

## Procedure

1. Set `PYTHONIOENCODING=utf-8` (or `PYTHONUTF8=1`) for the process, or reconfigure: `sys.stdout.reconfigure(encoding="utf-8")`.
2. Open files with an explicit encoding; use `utf-8-sig` when files may start with a BOM.
3. Write files with `newline=""` or `"\n"` to avoid unintended CRLF conversion.
4. Know that `python -I` ignores the user site-packages; packages installed with `pip install --user` disappear. Use a venv, or run without -I from a trusted directory.
5. For Polish text in regexes, prefer explicit Unicode escapes over relying on the console code page.

## Pitfalls

- Leaving an interactive REPL open by running `python` without a script in an automated shell.
- Writing reports through the console instead of to a UTF-8 file.

## Verification

- The script prints Polish characters correctly and the written file is valid UTF-8.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once.
