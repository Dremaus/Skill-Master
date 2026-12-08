---
name: self-hosted-report-link
description: "Publish a report (HTML with charts, optional language versions) at a private-but-shareable URL on your own server with TLS, an unguessable path and no directory listing, and remove earlier copies shared elsewhere. Use when \"make a link I can send to the CEO\", \"host it on my VPS\", or when a report must not stay on a third-party sharing service."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Sharing a report from your own server

Unguessable path, static files only, TLS, no index, and a known way to take it down.

## When to use

- A report must be shared with an external person via link.

## Procedure

1. Generate a random path segment (for example 128-bit hex) for the report folder.
2. Serve static files only; disable directory listing; `/` of the share host returns 404.
3. Add `X-Robots-Tag: noindex` and `Referrer-Policy: no-referrer`.
4. Bundle assets locally (no CDN calls that leak the URL as referrer).
5. Provide language versions as separate pages with a switch.
6. Test: report URL 200, parent path 404, path traversal (`/../`) 404.
7. If an earlier copy was shared via another service and the owner wants it gone, delete it there.

## Pitfalls

- Putting client names in the URL.
- Leaving debug data (raw logs, internal hostnames) inside the HTML.

## Verification

- All checks return expected status; the HTML contains no internal hostnames or tokens.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback.
