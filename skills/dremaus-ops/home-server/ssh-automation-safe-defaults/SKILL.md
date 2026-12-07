---
name: ssh-automation-safe-defaults
description: "A standard SSH invocation and habits for scripted access to servers: batch mode, timeouts, pinned host keys in a dedicated known_hosts, connection reuse, and backoff so fail2ban does not lock you out. Use when scripting ssh/scp to a VPS or home server, when SSH \"hangs waiting for a password\", \"Connection reset\", or after many quick connections start to time out."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Safe SSH defaults for automation

One SSH prefix for all automation, plus rules that keep scripted access fast, non-interactive and unbanned.

## When to use

- An agent or script will run many commands on a remote host.
- SSH calls hang, prompt for input, or suddenly time out after a burst.

## Procedure

1. Use a prefix like `ssh -i <key> -o BatchMode=yes -o ConnectTimeout=8 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=<project_known_hosts> <user>@<host>`.
2. Pin the host key once (verify the fingerprint out of band), store it in the project known_hosts file, and never use `StrictHostKeyChecking=no` in automation.
3. Batch work into one connection: send a script with `ssh ... "bash -s" < script.sh` instead of 20 separate calls.
4. For repeated calls use connection sharing (`-o ControlMaster=auto -o ControlPath=<dir>/%C -o ControlPersist=60`).
5. On transient errors retry with backoff (2, 5, 15 s) and stop after 3 attempts; do not hammer the host.
6. Use `sudo -n` in scripts so a missing sudo rule fails fast instead of waiting for a password.

## Pitfalls

- Many quick connections trigger fail2ban or provider rate limits and look like an outage.
- Quoting through PowerShell -> ssh -> bash mangles `$` and quotes; send a script file instead.
- Printing environment or `.env` content over SSH leaks secrets into logs; query only what you need.

## Verification

- A failed auth returns immediately with a non-zero exit, no prompt.
- Host key mismatch aborts the script.

## Origin

Distilled from VPS and home-server operations where repeated SSH calls were banned by fail2ban and nested quoting broke remote commands.
