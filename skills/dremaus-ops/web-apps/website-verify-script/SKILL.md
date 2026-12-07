---
name: website-verify-script
description: "Write a small, deterministic verification script for a site: status codes, redirects, required text, absent text, headers and sitemap counts, with retries for cold starts but no flaky timing. Use when \"verify the site after deploy\", building a verify-site check for CI, or when a check failed once on connection refused or a lazy image. Includes a JSON-driven checker."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Deterministic website verification script

A list of URL expectations, checked the same way every time, with output that says exactly what failed.

## When to use

- After deploying a site or changing its proxy.
- A manual browser check is being repeated often.

## Procedure

1. Write expectations as JSON: `[{"path": "/pl/", "status": 200, "contains": ["<h1"], "notContains": ["TODO"]}, {"path": "/", "status": 302, "location": "/pl/"}]`.
2. Run `node scripts/verify-site.mjs https://example.com checks.json` (retries connection errors up to 3 times, does not follow redirects so they can be asserted).
3. Start local servers before checking and wait until the port answers; do not race the server.
4. Check things that do not depend on rendering timing (HTML, headers), not lazy-loaded images.
5. Keep the expectations in the repo and update them in the same PR as the content.

## Scripts

- `scripts/verify-site.mjs`: checks a list of URL expectations (status, location, contains, notContains, header) against a base URL with bounded retries; exit 1 on any failure.

## Pitfalls

- Markers that are marketing copy change often; prefer stable markers such as a meta tag.
- Following redirects hides a broken redirect target.

## Verification

- The script exits 0 against production and fails when one expectation is broken on purpose.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer.
