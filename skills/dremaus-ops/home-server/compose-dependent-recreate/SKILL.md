---
name: compose-dependent-recreate
description: "When recreating one Compose service (new image, new env), also recreate services that attach to it via network_mode, shared namespaces or startup-only connections, otherwise they keep stale references. Use when you ran docker compose up -d --no-deps for one service, when a sidecar or sampler stopped working after its parent restarted, or when a container talks to an old IP of another container."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Recreating dependent containers together

--no-deps is fast and dangerous: list who depends on the service before using it.

## When to use

- A single service is recreated during a deploy.
- A companion container silently stops working afterwards.

## Procedure

1. Find dependents: services with `network_mode: service:<svc>`, `depends_on` that only connect at startup, or that cached the parent IP.
2. Recreate parent and dependents together: `docker compose up -d <svc> <dependent...>`.
3. Do not hard-code container IPs; use service names (Docker DNS) and reconnect on failure.
4. Add a rule to the deploy script and the handover document.
5. Verify dependents produce fresh data after the deploy.

## Pitfalls

- A sidecar using `network_mode: service:x` loses its network when x is recreated.
- Relays that cached an IP of a container that got a new one after restart.

## Verification

- Dependents show fresh output (logs/data timestamps) after the deploy.

## Origin

Distilled from operating a small Docker Compose server and a VPS, where these mistakes happened at least once. A sampler container stopped after its gateway was recreated with --no-deps; a relay also kept a stale container IP.
