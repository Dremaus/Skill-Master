---
name: security-headers-after-domain-migration
description: "Audit and fix response headers when sites move to new domains or a new proxy: HSTS duplicates, nosniff, frame options, referrer policy, and CSP connect-src entries still pointing at the old domain. Includes a scanner for old-domain references in built assets. Use when \"migrating to a new domain\", \"sync stopped working after the move\", \"duplicate Strict-Transport-Security\", or reviewing headers of a reverse proxy."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Security headers and CSP after a domain move

Headers live in one place (the proxy); the app bundle and CSP must agree on which origins the app talks to.

## When to use

- Hostnames change and apps call APIs on other origins.
- A header scan shows duplicates or missing headers.

## Procedure

1. Fetch headers for each host: `curl -sI https://<host>/`.
2. Remove duplicates: if both the app (nginx in the container) and the proxy set HSTS, keep one.
3. Set baseline: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or CSP frame-ancestors), `Referrer-Policy`.
4. Scan the built assets for the old domain: `node scripts/find-old-domain.mjs <dist> --old old.example --csp "<csp header>"`; every remaining URL is either migrated or added to CSP on purpose.
5. Retest the feature that uses the API (sync, upload) in a browser and watch the console for CSP violations.

## Scripts

- `scripts/find-old-domain.mjs`: lists files that still reference an old domain and the CSP connect-src origins the bundle needs but the policy lacks.

## Pitfalls

- A `nosniff` header on an endpoint that serves scripts with the wrong content type breaks admin UIs; fix the content type.
- Basic-auth 401 pages may still reveal the `Server` header.

## Verification

- Scanner reports no unexpected old-domain references.
- No CSP violations in the console for the main flows.
- Each security header appears once.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live. After a move, one app still embedded the old sync origin and the new CSP blocked it.
