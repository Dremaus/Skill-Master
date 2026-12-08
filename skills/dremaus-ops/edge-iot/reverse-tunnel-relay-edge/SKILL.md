---
name: reverse-tunnel-relay-edge
description: "Connect devices behind NAT to a cloud relay with reverse SSH tunnels that are restricted per device (only listed ports, no shell), pinned host keys, and a supervisor loop that recovers. Use when field devices on cellular or marina Wi-Fi must be reachable without VPN, writing authorized_keys restrictions with permitlisten, or debugging a tunnel loop that exits immediately. Includes a key-line generator."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Reverse SSH tunnels from field devices to a relay

Each device key may only open its own listed ports on the relay; the loop must survive restarts.

## When to use

- Devices cannot accept inbound connections.
- A relay VPS aggregates many devices.

## Procedure

1. Generate a key per device; on the relay add a restricted line: `node scripts/authorized-keys-line.mjs --key "<pubkey>" --ports 40101,40102 --comment unit-a` gives `restrict,port-forwarding,permitlisten="localhost:40101",... ssh-ed25519 ...`.
2. Pin the relay host key on the device (`StrictHostKeyChecking=yes` with known_hosts shipped by the installer).
3. Run the tunnel under a supervisor loop with `ServerAliveInterval`, `ExitOnForwardFailure=yes` and a lock so only one loop runs.
4. Do not let children inherit the lock file descriptor (`9>&-` for ssh and helper processes), or a restarted loop sees the lock held and exits.
5. Start detached (`nohup setsid run.sh &`) so it survives the installer shell.
6. Allocate port ranges per device and keep the table in the repo.

## Scripts

- `scripts/authorized-keys-line.mjs`: builds and validates a restricted authorized_keys line (restrict, port-forwarding, permitlisten per port) for a device public key.

## Pitfalls

- Install scripts that print private keys or tokens to the console.
- Using a hostname the device cannot resolve; use what the device can reach.

## Verification

- From the relay, `ss -ltn` shows only the device's ports.
- Killing the ssh process brings the tunnel back within the loop interval.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. A lock descriptor inherited by ssh made restarted loops exit immediately until it was closed for children.
