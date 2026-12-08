---
name: ssrf-ip-guard
description: "Block server-side requests to private, loopback, link-local and metadata addresses after DNS resolution, including IPv4-mapped IPv6 addresses, redirects and DNS rebinding. Use when an app fetches user-provided URLs (webhooks, link previews, website enrichment), when a BlockList unexpectedly blocks all IPv4, or when reviewing SSRF protections. Includes an address classifier with tests."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# SSRF guard for server-side URL fetching

Resolve, unwrap, classify every address, pin it for the request, and re-check on each redirect.

## When to use

- The server fetches URLs supplied by users or data.
- Reviewing an SSRF fix.

## Procedure

1. Allow only http/https and default ports unless needed.
2. Resolve the host; reject if any resolved address is blocked (`node scripts/ip-guard.mjs <ip>` shows the classification logic).
3. Unwrap IPv4-mapped IPv6 (`::ffff:a.b.c.d`) before checking; do not add `::ffff:0:0/96` to a Node BlockList as a block rule - that blocks every IPv4 address checked as mapped.
4. Block: 0.0.0.0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.168/16, 198.18/15, multicast, ::1, fc00::/7, fe80::/10.
5. Connect to the checked IP (pin) to avoid DNS rebinding; send the original Host header/SNI.
6. Disable automatic redirects; validate each Location the same way, with a small redirect limit.
7. Limit response size and time.

## Scripts

- `scripts/ip-guard.mjs`: classifies IPv4/IPv6 addresses (including IPv4-mapped IPv6) as public or blocked with a reason.

## Pitfalls

- Checking the hostname string instead of resolved addresses.
- Following redirects with the HTTP client default.

## Verification

- Tests cover private, loopback, mapped and public addresses and a redirect to a private address.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. A BlockList entry for the IPv4-mapped range blocked all IPv4 traffic in an enrichment fetcher.
