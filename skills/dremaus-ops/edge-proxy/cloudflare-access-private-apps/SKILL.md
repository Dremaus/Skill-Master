---
name: cloudflare-access-private-apps
description: "Put admin or internal web apps behind Cloudflare Access (Zero Trust) and verify the protection from outside, while keeping public sites public. Use when an internal tool, outreach CRM, demo or dashboard on a tunnel must \"not be public\", when adding login in front of an app without changing its code, or when checking that a protected hostname really requires login."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Protecting private apps with Cloudflare Access

Access policy per hostname, verified by an unauthenticated request that must redirect to login.

## When to use

- A hostname serves an app with sensitive data or admin actions.
- Basic auth alone is not enough or is awkward to share.

## Procedure

1. Create a self-hosted Access application for exactly that hostname (and paths if needed).
2. Policy: allow only named e-mails or an identity provider group; session duration short for admin apps.
3. Keep app-level auth too (defense in depth).
4. Verify unauthenticated: `curl -sI https://<host>/` returns 302 to the Access login, and sensitive paths (`/api/...`) are also redirected.
5. Verify authenticated access in a browser once.
6. List protected and public hostnames in the runbook.

## Pitfalls

- Protecting the hostname but exposing the same app on another hostname or IP.
- Apps that return 200 for any path (SPA fallback) look exposed in scans; check content, not only status.

## Verification

- Unauthenticated 302 to the Access domain for every protected hostname.
- Public hostnames still return 200 without login.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live.
