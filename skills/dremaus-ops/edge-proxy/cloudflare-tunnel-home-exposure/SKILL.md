---
name: cloudflare-tunnel-home-exposure
description: "Decide and execute how to publish apps from a home server without opening router ports: Cloudflare Tunnel setup, the trade-offs to accept, the token handling, and the cutover checks. Use when asked \"how do I put my home server online\", \"port forwarding or tunnel\", \"set up cloudflared\", or when moving sites from a VPS to a machine behind NAT."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Exposing a home server with Cloudflare Tunnel

Tunnel out, never port-forward in; accept the trade-offs explicitly and keep the old hosting as rollback.

## When to use

- A machine behind NAT or CGNAT must serve public HTTPS sites.
- The user is choosing between port forwarding, a VPS relay and a tunnel.

## Procedure

1. Write the decision down with conditions: Cloudflare terminates TLS (it can see traffic), so private apps get Cloudflare Access; an off-box backup and monitoring exist before cutover; Wi-Fi power saving is off.
2. Create the tunnel in the dashboard and install `cloudflared` as a service with the token. The token is a secret: the user pastes it only into the server terminal, never into chat, photos or messaging apps.
3. Route each public hostname to the local reverse proxy (`http://localhost:80` or the Caddy container), not directly to each app, so headers and redirects live in one place.
4. Keep the old hosting live until each hostname passes checks through Cloudflare (status, content marker, TLS).
5. Cut over one low-risk static site first, then the rest.
6. Document rollback: switch DNS/hostnames back to the old host.

## Pitfalls

- If the install command with the token is pasted somewhere visible, delete and recreate the tunnel, then clear shell history.
- Testing from a machine with negative DNS cache gives false failures; test with `curl --resolve host:443:<edge-ip>` or `dig @<authoritative>`.
- Forgetting that the origin sees Cloudflare IPs; configure trusted proxies so apps log the real client IP.

## Verification

- `cloudflared tunnel info` shows healthy connections.
- Each hostname returns the expected status through the edge (Access-protected ones return a redirect to login).
- Old hosting still works until decommissioned.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live. A four-voice council rejected port forwarding and accepted the tunnel with explicit conditions.
