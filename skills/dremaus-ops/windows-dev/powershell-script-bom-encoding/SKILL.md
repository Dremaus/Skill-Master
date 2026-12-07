---
name: powershell-script-bom-encoding
description: "Keep .ps1 scripts with non-ASCII text (Polish, German) working in Windows PowerShell 5.1, which reads BOM-less files as ANSI, and check or add the BOM automatically. Use when a PowerShell script shows garbled characters, string literals break, a .ps1 written by a tool behaves differently from one saved in an editor, or before committing .ps1 files. Includes a checker."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# PowerShell script encoding and BOM

Windows PowerShell 5.1 needs UTF-8 with BOM for non-ASCII scripts; PowerShell 7 does not, but the BOM is harmless.

## When to use

- Writing or generating .ps1 files with non-ASCII characters.
- Scripts work in pwsh 7 but not in powershell.exe.

## Procedure

1. Run `node scripts/ps1-bom-check.mjs <dir>` to list .ps1/.psm1 files that contain non-ASCII bytes but no UTF-8 BOM.
2. Fix with `--fix` (adds the BOM) or save as "UTF-8 with BOM" in the editor.
3. In PowerShell 5.1, write files with `Set-Content -Encoding utf8` (adds BOM) or `Out-File -Encoding utf8`.
4. Keep `.gitattributes` from converting the encoding; Git does not touch BOMs.
5. Test with `powershell.exe -NoProfile -File script.ps1`, not only pwsh.

## Scripts

- `scripts/ps1-bom-check.mjs`: finds PowerShell files with non-ASCII content but no UTF-8 BOM; `--fix` prepends the BOM.

## Pitfalls

- Generating .ps1 from Python or Node without a BOM.
- Byte-level edits that drop the BOM.

## Verification

- Checker reports no files.
- The script runs in powershell.exe and prints the right characters.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once. Several tool scripts with Polish text failed until a BOM was added in a dedicated PR.
