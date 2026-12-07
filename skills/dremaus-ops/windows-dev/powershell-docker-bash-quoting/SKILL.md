---
name: powershell-docker-bash-quoting
description: "Run multi-step bash in Docker containers or over SSH from PowerShell without losing $ variables, quotes or output: write the script to a file, mount it, run it, and redirect output to a file you read back. Use when docker run ... bash -c from PowerShell mangles variables, output is garbled or missing, or nested quotes from PowerShell through docker into bash break."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Running bash inside containers from PowerShell without quoting bugs

Three quoting layers are two too many; move the bash into a file.

## When to use

- A container command needs loops, variables or pipes.
- Output from a container is truncated or garbled in PowerShell.

## Procedure

1. Write the commands to `work/verify.sh` (LF line endings).
2. Run: `docker run --rm -v "${PWD}/work:/b" <image> bash /b/verify.sh > work/out.txt 2>&1`.
3. Read `work/out.txt` instead of relying on console capture.
4. Use named containers (`--name x`, `docker rm -f x`) instead of capturing IDs into variables across layers.
5. For SSH, `ssh host "bash -s" < work/remote.sh`.

## Pitfalls

- `$` inside double-quoted PowerShell strings is expanded by PowerShell first.
- CRLF in the script file makes bash fail with `$'\r': command not found`.

## Verification

- The output file contains the expected markers from each step.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once.
