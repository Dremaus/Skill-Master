---
name: edge-cache-asset-versioning
description: "Make CSS, JS and images update immediately after deploy when a CDN (for example Cloudflare) caches them for hours: content-hash query strings or filenames, LF-normalized hashing, and checks of cache headers. Use when \"the new CSS does not show\", \"Cloudflare serves the old file\", og:image did not refresh, or setting up a static site generator that should cache-bust. Includes a script."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Versioned assets behind a CDN cache

Change the URL when the content changes; never rely on purge or max-age luck.

## When to use

- A static site is behind a CDN with long `max-age` on assets.
- Users see old styles after a deploy.

## Procedure

1. Check the cache: `curl -sI https://<host>/css/site.css | grep -i -E "cf-cache-status|cache-control|age"`.
2. Add a content hash to asset URLs: `node scripts/version-assets.mjs <site-dir>` rewrites `href`/`src` references to local assets with `?v=<sha256-10>`.
3. Hash LF-normalized bytes so Windows (CRLF) and Linux builds give the same hash.
4. Keep HTML itself short-cached (or no-cache) so new asset URLs are picked up.
5. For social images (`og:image`), also version the URL; scrapers cache aggressively.

## Scripts

- `scripts/version-assets.mjs`: rewrites local CSS/JS/image references in HTML files to `?v=<hash>` using LF-normalized content hashes; `--check` mode fails if any reference is stale.

## Pitfalls

- Hashing raw bytes on Windows with autocrlf produces different hashes than CI.
- Purging the CDN by hand is not repeatable and does not fix browser caches.

## Verification

- `version-assets.mjs --check` passes.
- The live HTML references the new `?v=` and the asset returns 200.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live. A deploy looked broken because CSS was cached for 4 hours at the edge; a generator hash also differed between CRLF and LF checkouts.
