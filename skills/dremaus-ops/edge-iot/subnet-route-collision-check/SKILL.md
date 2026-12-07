---
name: subnet-route-collision-check
description: "Detect overlapping LAN subnets, VPN subnet routes and container networks before adding a site to a VPN or relay (many sites use the same 192.168.x.0/24 or 172.16.x.0/24), including bare IPs treated as /32. Use when adding a new site to Tailscale/WireGuard, a route is held by an old offline node, containers cannot reach a device, or \"Bad CIDR\" errors appear. Includes an overlap checker."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Detecting overlapping subnets and routes

List every network involved, check overlaps mechanically, then route by unique ranges or NAT.

## When to use

- Connecting several remote LANs to one network.
- A device is unreachable although the tunnel is up.

## Procedure

1. Collect networks: each site LAN, VPN subnet routes, Docker bridge networks (`docker network inspect`), the relay host.
2. Run `node scripts/cidr-overlap.mjs 10.0.0.0/8 172.16.0.0/12 <site-a> <site-b> ...`; bare IPs are treated as /32.
3. For overlaps between sites, do not advertise the same route from two nodes; use per-site NAT or reach devices through the site gateway.
4. Remove stale routes held by offline nodes (old device identities) after confirming they are unused.
5. Avoid ranges that collide with public or special-use blocks used by some devices.

## Scripts

- `scripts/cidr-overlap.mjs`: parses CIDRs and bare IPs and prints every overlapping pair; exit 1 if any overlap.

## Pitfalls

- A new node registers while the old offline node still holds the route.
- Docker default networks overlapping a site LAN.

## Verification

- Checker shows no unintended overlaps; route table on the VPN shows each route owned by one online node.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Several sites used the same LAN range, an old offline node kept a subnet route, and a bare IP once failed CIDR parsing.
