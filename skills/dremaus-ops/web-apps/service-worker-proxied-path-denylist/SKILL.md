---
name: service-worker-proxied-path-denylist
description: "Prevent a PWA service worker navigation fallback from hijacking paths that belong to other backends on the same origin (remote panels, admin UIs, API docs), which makes links open the app shell instead. Use when \"the link opens the app instead of the page\", a proxied tool under the same domain shows the PWA, or adding a new reverse-proxied path next to a PWA."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Keeping the service worker away from proxied paths

Every non-app path on the origin goes into the navigation fallback denylist.

## When to use

- The PWA shares an origin with other proxied paths.
- A tile or link to /something opens the app's default tab.

## Procedure

1. List paths on the origin that are not the SPA (for example `/api/`, `/panel/`, `/docs/`).
2. Add them to the service worker navigation fallback denylist (Workbox `navigateFallbackDenylist: [/^\/api\//, /^\/panel/]`).
3. Bump the service worker version so clients update; tell users to reload once.
4. Test with the worker active: open the proxied path directly and from an in-app link.

## Pitfalls

- Testing in a fresh profile where no worker is installed: the bug only shows with an active worker.
- Using the denylist for the app's own deep links breaks offline navigation.

## Verification

- Proxied paths load their own content with the worker active.
- App deep links still work offline.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. A remote-panel tile kept opening the energy tab until its path was added to the denylist.
