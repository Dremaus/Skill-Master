---
name: git-bash-path-translation
description: "Avoid broken paths when Git Bash, native Windows Node/Python and PowerShell share work: /c/... and /tmp inside code, MSYS converting arguments that start with a slash, and files landing in D:\\tmp. Use when \"MODULE_NOT_FOUND /c/Users\", a script wrote to an unexpected folder, a \"/\" argument became a Windows path, or /tmp differs between tools."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Path translation between Git Bash, Node and Python on Windows

Git Bash translates paths only in arguments, never inside code strings; pass paths as arguments or use drive paths.

## When to use

- Running Node or Python from Git Bash on Windows.
- Files are missing or appear in odd places.

## Procedure

1. Inside code (node -e, python -c, heredocs) use relative paths or drive paths like `C:/work/x`, never `/c/...` or `/tmp/...`.
2. Pass paths as process arguments; Git Bash converts them for native programs.
3. Get a Windows path from bash with `cygpath -m <path>`.
4. If an argument must stay literal (for example `/` or `/api`), disable conversion for that call: `MSYS_NO_PATHCONV=1 cmd ...` or use a token the script maps.
5. Use a project-local temp folder instead of /tmp when several tools share files.

## Pitfalls

- Python `open("/tmp/x")` on Windows writes to `<current-drive>:\tmp\x`.
- scp to `/tmp/x.js` where a directory of that name exists creates nested paths.

## Verification

- `ls` from bash and `dir` from PowerShell see the same file at the expected path.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once.
