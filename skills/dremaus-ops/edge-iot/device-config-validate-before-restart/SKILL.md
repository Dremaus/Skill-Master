---
name: device-config-validate-before-restart
description: "Change per-device configuration files (YAML point maps, unit files) on a server safely: validate against the schema first, back up with a date suffix, restart only the affected unit, and watch for crash loops. Use when editing a device or vessel YAML on production, a gateway crash-loops after a config change, or deploying a new unit file."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Validate device configuration before restarting a service

Schema check, backup, single restart, watch; never restart everything for one file.

## When to use

- A config file for one device/unit changes on a server.

## Procedure

1. Validate locally with the project validator (for example `pnpm validate:<configs>`) and check the expected point count.
2. On the server: `cp unit.yaml unit.yaml.bak-<date>`, then copy the new file.
3. Restart only that unit's service/container.
4. Watch for 2-3 minutes: restart count, logs for schema errors, health endpoint.
5. On crash loop, restore the backup and restart; then fix the cause (orphan lines from regex edits, forbidden fields, hosts outside the allowed subnet).
6. Record what changed in the deploy note.

## Pitfalls

- Regex edits of YAML leaving an orphan line from a multi-line value.
- Config that passes the schema but references a device address outside the reachable subnet.

## Verification

- Unit healthy with restart count unchanged after the watch window.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Gateways crash-looped after YAML edits (an orphan line, a forbidden device path, a host outside the subnet) until configs were validated first.
