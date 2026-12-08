---
name: pwa-base-path-build
description: "Build and verify a PWA that is served under a sub-path such as /app/: bundler base, manifest scope and start_url, service worker scope and registration path, and absolute asset URLs. Use when a PWA \"works at / but not under /app/\", the install prompt is missing, the service worker never activates on the sub-path, or before deploying an app behind a path prefix. Includes a dist checker."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Building a PWA for a sub-path

Base, manifest scope, start_url and service worker scope must all name the same path.

## When to use

- A PWA is deployed under a path prefix next to other sites.
- Install or offline mode works locally but not in production.

## Procedure

1. Set the bundler base (Vite `base: "/app/"`, or the framework equivalent) and rebuild.
2. Manifest: `start_url` and `scope` both `/app/` (or relative `./` resolved to `/app/`); icon paths relative to the manifest.
3. Register the service worker from `/app/sw.js` with `{ scope: "/app/" }`; a worker at the site root controls everything, a worker under `/app/` cannot control `/`.
4. Run `node scripts/check-pwa-base.mjs dist --base /app/` to verify manifest fields, asset URLs in index.html and the registration path.
5. Serve with the proxy that keeps the prefix (for Caddy: `handle`, not `handle_path`).
6. Test install and offline reload in a browser on the deployed URL.

## Scripts

- `scripts/check-pwa-base.mjs`: checks a built PWA folder: manifest start_url/scope, index.html asset URLs and service worker registration all use the expected base path.

## Pitfalls

- Relative `start_url: "/"` sends installed users to the landing page.
- Old service workers from a previous root deployment keep controlling the page; unregister them once.

## Verification

- Checker passes.
- DevTools Application tab shows the manifest and an activated worker with scope /app/.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. A field-service PWA was moved under /app/ of a product site.
