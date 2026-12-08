---
name: local-dev-process-hygiene
description: "Start dev servers and test servers on free ports and stop only the processes you started, verified by PID, port and command line; never kill broad process names. Use when a port is already in use, when tests leave servers running, before \"taskkill node.exe\", or when cleaning up after E2E runs."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Starting and stopping local dev processes safely

Track your own PIDs; anything else on the machine belongs to someone else.

## When to use

- Running local servers for tests or previews.
- A port conflict or a leftover process appears.

## Procedure

1. Before starting, check the port (`netstat -ano | findstr :<port>` or `Get-NetTCPConnection -LocalPort <port>`; `lsof -i :<port>` on Unix).
2. If busy and not yours, choose another port; pass it via env or flag.
3. Record the PID of what you start (background start returns it).
4. To stop: confirm PID -> command line (`Get-CimInstance Win32_Process -Filter "ProcessId=<pid>"`) matches what you started, then stop that PID.
5. Never `taskkill /IM node.exe /F` or `pkill node`; other agents and the user run node too.
6. Restore files that tests regenerated (screenshots, reports) unless they are the intended output.

## Pitfalls

- A second run against the same database duplicates data; start test servers on a fresh DB.
- Leaving a static server running blocks the next session.

## Verification

- After cleanup, only processes that existed before remain on the ports you used.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once. A broad "kill all node" was denied for good reason; afterwards only verified PIDs were stopped.
