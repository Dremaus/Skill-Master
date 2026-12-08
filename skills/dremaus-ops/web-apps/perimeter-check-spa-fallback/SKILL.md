---
name: perimeter-check-spa-fallback
description: "Check which sensitive paths (/.env, /admin, /api/export, /.git/config) are really exposed on a web app, without being fooled by SPA fallback that returns 200 with index.html for every path. Use when a scanner reports \"200 on /.env\", running a quick external security check of a deployed app, or verifying that auth protects APIs. Includes a classifier script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Perimeter checks that see through SPA fallbacks

Compare the body with the app shell; 200 plus index.html is not exposure, 200 plus real content is.

## When to use

- A scan lists many 200 responses on sensitive paths.
- After deploying an app behind a proxy and auth.

## Procedure

1. Fetch the shell: GET `/` and hash the body.
2. Run `node scripts/perimeter-check.mjs https://app.example.com /.env /.git/config /api/users /admin`; each path is classified as `blocked` (401/403/404), `redirect`, `spa-fallback` (body equals shell) or `CONTENT` (needs review).
3. Review every `CONTENT` result manually; real exposures are fixed at the proxy (deny) and in the app.
4. For API paths, also call with a wrong method or without credentials and expect 401/403/405, not 200.

## Scripts

- `scripts/perimeter-check.mjs`: fetches given paths and classifies responses as blocked, redirect, spa-fallback or content by comparing with the shell page.

## Pitfalls

- Declaring an incident because of SPA fallback.
- Missing an exposure because the real file is small and you only looked at status codes.

## Verification

- No path is classified CONTENT unless intended.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. A live check of a demo app showed 200 on sensitive paths that turned out to be the SPA fallback, while the protected app returned 401.
