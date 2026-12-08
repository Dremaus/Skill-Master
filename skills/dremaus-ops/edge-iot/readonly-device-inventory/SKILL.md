---
name: readonly-device-inventory
description: "Inventory a production device (PLC, embedded Linux controller, gateway) remotely without changing anything: open ports, services, firmware, interfaces, via a jump host, with a written read-only contract. Use when asked to \"scan the ports and inventory the controller, read only\", before integrating with an unknown device, or when only a neighbouring device has shell access."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Read-only inventory of a production controller

Look, do not touch: TCP connect checks, banners and read commands only, with the user approving each hop.

## When to use

- A device in production must be understood before integration.
- Access exists only through another device on the same LAN.

## Procedure

1. Write the contract first: allowed commands (read), forbidden (writes, restarts, config saves, approving routes), stop conditions.
2. From the jump host, check reachability (`ping -c1`, `ip neigh`) and ports with a connect scan: `for p in 22 80 443 502 4840 ...; do nc -z -w2 <ip> $p && echo "$p open"; done` (BusyBox has no `/dev/tcp`).
3. Collect banners and versions with harmless requests (HTTP HEAD, SSH banner), not logins with guessed passwords.
4. If SSH requires a password you do not have, stop and record it; do not try defaults.
5. Record findings in a table: port, service, evidence, risk; commit the partial result as a draft PR if useful.

## Pitfalls

- Using scanners with aggressive scripts that can crash fragile controllers.
- Approving routes or enabling features "just to test".

## Verification

- No configuration or state change on the device (same uptime, same config checksum if available).

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. A PLC was scanned from a neighbouring controller shell; SSH needed credentials and the work stopped there.
