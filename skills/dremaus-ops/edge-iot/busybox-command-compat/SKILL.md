---
name: busybox-command-compat
description: "Write shell commands for embedded Linux devices with BusyBox (controllers, routers, gateways) where GNU flags are missing or behave differently: head, grep, wget, pkill, nc, /dev/tcp. Use when a command works on Ubuntu but fails on the device, \"invalid option\", grep returns a false 0, or when preparing scripts for an embedded controller."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Commands that work on BusyBox devices

Assume BusyBox applets, test the exact applet, and prefer the simplest POSIX form.

## When to use

- Commands run on an embedded device shell.
- A script fails only on the device.

## Procedure

1. Check applets: `busybox --list` and `<cmd> --help` on the device.
2. Use `head -n 1` not `head -1`; `grep -c` may differ in edge cases, so also test with a known match.
3. BusyBox `wget` lacks options like `--max-redirect`; parse `wget -S` output or use curl if present.
4. `pkill -f "ssh -N ..."` can parse `-N` as its own option; use `pkill -f "[s]sh .*pattern"` or find PIDs with `ps | grep`.
5. No `/dev/tcp`; use `nc -z -w2 host port`.
6. No bash on many devices; write POSIX sh (no arrays, no `[[ ]]`).

## Pitfalls

- Testing a script on a desktop Linux and assuming it works on the device.
- Long pipelines through PowerShell quoting before reaching the device.

## Verification

- The command was run on the device (or the same BusyBox version) with the expected output.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site.
