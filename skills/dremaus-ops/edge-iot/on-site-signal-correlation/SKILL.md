---
name: on-site-signal-correlation
description: "Identify which network address, register or message belongs to which physical device by having someone on site toggle devices one by one while you record traffic or values with timestamps. Use when \"which panel has which IP\", unknown modules on a LAN, mapping lights or pumps to channels, or when documentation and reality disagree."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Mapping devices by correlating actions on site

One action at a time, a timestamp for each, and a recorder running the whole time.

## When to use

- Device documentation is missing or wrong.
- Someone can operate devices physically while you observe.

## Procedure

1. Start the listener first (traffic capture, value logger) with timestamps.
2. Give the on-site person a numbered list: one action per line, wait 10 s between actions, note the time of each.
3. Correlate changes with actions; a mapping needs a repeat (on then off).
4. Record the mapping in a table with evidence (time, observed change).
5. Mark anything that changed without an action as noise or another device.

## Pitfalls

- Several actions at once make correlation impossible.
- Assuming tablet or panel IDs match network addresses.

## Verification

- Each mapping confirmed twice.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Lighting modules and panels were mapped to addresses by correlating commands with what the owner switched on board.
