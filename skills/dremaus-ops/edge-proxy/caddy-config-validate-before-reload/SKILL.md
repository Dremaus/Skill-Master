---
name: caddy-config-validate-before-reload
description: "Validate a Caddyfile inside the running container before reloading, with the same mounts and environment, and roll back on failure. Use when editing a Caddyfile on a server, \"caddy reload failed\", \"EOF\" or \"module value cannot be null\" errors during validation, or when an imported snippet file is not found during validation."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Validate Caddy config before reload

Validate exactly what will run: same binary, same mounts, same env placeholders.

## When to use

- Before every Caddyfile change on a live server.
- Validation passes locally but fails on the server, or the reverse.

## Procedure

1. Copy the new file next to the live one; keep the old as `Caddyfile.bak-<ts>`.
2. Validate with the container binary: `docker exec -i <caddy> caddy validate --config /dev/stdin --adapter caddyfile < Caddyfile.new` (redirect stdin from the file; a consumed stdin gives "EOF").
3. If the config imports other files (`import auth.caddy`), validate in a throwaway container with the same bind mounts so imports resolve.
4. Set every environment placeholder used by the config (`{$SITE_DOMAIN}`); empty values cause "host module value cannot be null". In tests use dummy values like `*.test`.
5. Swap the file, `docker exec <caddy> caddy reload --config /etc/caddy/Caddyfile`, then curl key hosts.
6. On failure restore the backup and reload.

## Pitfalls

- Validating with a different Caddy version than production.
- Placeholder defaults with `?` behave differently between versions; set explicit values for security headers.

## Verification

- Validate exits 0 with the production binary.
- After reload, key hostnames respond as before.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live.
