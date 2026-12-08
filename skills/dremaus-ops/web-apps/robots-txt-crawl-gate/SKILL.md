---
name: robots-txt-crawl-gate
description: "Implement the robots.txt decision for a scraper or lead-enrichment job correctly per RFC 9309: unreachable robots (5xx, network error) means disallow all, 4xx means allow, longest matching rule wins, Allow beats Disallow on ties. Use when writing a crawler, a website-enrichment feature, or reviewing code that treats robots errors as allowed. Includes a reference implementation with tests."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# robots.txt gate for crawlers and enrichment jobs

When robots.txt cannot be read because of a server or network problem, do not crawl.

## When to use

- Code fetches third-party pages automatically.
- A review finds errors treated as allow.

## Procedure

1. Fetch `/robots.txt` with a short timeout and your real user agent.
2. Status 2xx: parse groups; pick the group matching your product token (case-insensitive), else `*`.
3. Status 4xx: no restrictions (allowed).
4. Status 5xx or network error/timeout: treat as complete disallow for now; retry later.
5. Match the path: longest matching rule wins; on equal length Allow wins; support `*` and `$`.
6. Use `node scripts/robots-decision.mjs` as a reference or test oracle; add unit tests for 5xx and network errors.
7. Respect the decision for every URL, and record it in logs without storing page content you were not allowed to fetch.

## Scripts

- `scripts/robots-decision.mjs`: decide(status, body, userAgent, path) per RFC 9309 with longest-match and Allow tie-break; CLI and module.

## Pitfalls

- Treating timeouts as "no robots.txt, allow everything".
- Matching only path prefixes and ignoring `$` and `*`.

## Verification

- Unit tests cover 200 allow/disallow, 404, 503 and network error.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. Writing an ADR exposed that the code treated network errors as allow, against RFC 9309; code, test and docs were fixed.
