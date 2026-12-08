---
name: caddy-path-prefix-hosting
description: "Host several sites or language versions under path prefixes (/pl/, /en/, /app/) in Caddy without breaking asset URLs: when to use handle_path (strips the prefix) or handle (keeps it), trailing-slash redirects, and root redirects. Use when \"assets 404 under /en/\", \"handle_path vs handle\", adding a language or app sub-path, or when redirects loop."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-proxy
---

# Serving sites under path prefixes in Caddy

Decide per prefix whether the files on disk include the prefix; that decides handle vs handle_path.

## When to use

- One hostname serves several directories by path.
- A sub-path deployment loads HTML but not CSS/JS.

## Procedure

1. Map URL prefix to directory: if `/pl/x` lives at `<root>/x`, use `handle_path /pl/*` (prefix stripped). If it lives at `<root>/pl/x`, use `handle /pl/*` (prefix kept).
2. Redirect the bare prefix: `redir /pl /pl/ 308` so relative URLs resolve.
3. Redirect the root to the default language: `redir / /pl/ 302` and keep robots.txt, sitemap.xml and favicon served at the root.
4. For apps built with a base path (Vite `base: "/app/"`), keep the prefix (`handle`) so the built absolute URLs match.
5. Test with `curl -sI` for: prefix without slash, prefix with slash, one nested asset, an unknown path.

## Example

```caddy
example.com {
  redir / /pl/ 302
  redir /pl /pl/ 308
  handle_path /pl/* { root * /srv/portal ; file_server }
  handle /en/* { root * /srv/portal ; file_server }
  handle { root * /srv/portal ; file_server }
}
```

## Pitfalls

- Using `handle_path` for an app built with absolute `/app/` asset URLs: HTML loads, assets 404.
- Relative asset paths in a second language folder (`../pl/css`) break if the trailing slash redirect is missing.

## Verification

- All four curl checks return the expected status.
- Browser devtools shows no 404 for assets on each prefix.

## Origin

Distilled from exposing several small web apps from a home server through Cloudflare Tunnel and Caddy, including the fixes that were needed after go-live.
