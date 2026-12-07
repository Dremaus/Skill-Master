---
name: pipefail-sigpipe-smoke-tests
description: "Find and fix shell checks that fail randomly with exit code 141 because `grep -q`, `head` or `awk exit` closes the pipe early while `set -o pipefail` is on. Use when a smoke test or CI step \"fails intermittently on big pages\", returns 141, or when reviewing bash scripts that use `curl ... | grep -q` with pipefail. Includes a scanner script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# SIGPIPE false failures under pipefail

`printf "$big" | grep -q x` under pipefail fails when grep exits before the writer finishes. Feed the data without a pipe or tolerate SIGPIPE explicitly.

## When to use

- A check passes on small responses and fails on large ones.
- Exit status 141 appears in logs.
- Reviewing scripts that combine `set -o pipefail` with early-exit readers.

## Procedure

1. Run `node scripts/find-pipefail-grep.mjs <dir>` to list scripts that enable pipefail and pipe into `grep -q`, `grep -m`, `head` or `sed q`.
2. Replace `printf "%s" "$body" | grep -q "$marker"` with a here-string: `grep -q -- "$marker" <<<"$body"`.
3. For downloads, save to a variable or file first (`body=$(curl -fsS "$url")`), then test.
4. If a pipe is unavoidable, wrap it: `{ cmd | grep -q x; } || [ "${PIPESTATUS[0]}" -eq 141 ]` and comment why.
5. Re-run the smoke test against the largest page several times.

## Example

```bash
set -euo pipefail
body=$(curl -fsS "$url")
# bad:  printf "%s" "$body" | grep -q "$marker"
grep -q -- "$marker" <<<"$body" && echo "PASS $url"
```

## Scripts

- `scripts/find-pipefail-grep.mjs`: scans shell files for pipefail plus early-exit pipe readers and prints file:line.

## Pitfalls

- Disabling pipefail globally hides real failures in other pipelines.
- Here-strings need bash, not POSIX sh; check the shebang.

## Verification

- Scanner reports no findings.
- Smoke test passes 10 times in a row against the largest page.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. A 40 KB portal page made `printf | grep -q` exit 141 and triggered a rollback.
