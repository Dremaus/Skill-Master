---
name: user-run-command-handoff
description: "Write commands that a non-technical user will type or paste on a machine you cannot reach, so they work the first time and return evidence you can read. Use when you \"cannot SSH in\", the user is at the server console, on a boat or on a phone, or says \"give me the command\" / \"przygotuj komendę\" / \"daj skrypt do konsoli\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Handing commands to a user who runs them

Small, copy-safe steps with a captured result, instead of long fragile one-liners.

## When to use

- The target is only reachable by the user (console, remote desktop, device shell).
- Earlier pasted commands failed because of typos or truncation.

## Procedure

1. State where to run it (which machine, which shell) in one line before the block.
2. Prefer a downloaded script file over `curl | bash`: `curl -fsSLo /tmp/x.sh <url> && less /tmp/x.sh && bash /tmp/x.sh` so a failed download is visible.
3. Keep each block under ~3 lines; split long installs into numbered steps that each print `OK step N` at the end.
4. Make the command write its result to a file and print a short summary (`... | tee /tmp/result.txt | tail -n 20`), so the user can photograph or paste 20 lines.
5. Avoid characters that break in transit: smart quotes, `$` inside double quotes when going through PowerShell, trailing spaces after `\`.
6. Never include secrets in the command. If one is needed, read it from a prompt (`read -rs TOKEN`) or an existing file.
7. Tell the user exactly what success looks like (the line to expect) and what to send back on failure.

## Pitfalls

- Asking the user to retry blindly after a failure; ask for the output first.
- Commands that depend on the current directory or a capitalised folder name (`Downloads` vs `downloads`).
- Assuming BusyBox or minimal shells support GNU flags.

## Verification

- The user can report success by quoting the expected line.
- Every block is idempotent or says it must be run once.

## Origin

Distilled from many sessions where commands had to be run by the owner on a server console, a boat controller or over a phone, and long one-liners failed on typos.
