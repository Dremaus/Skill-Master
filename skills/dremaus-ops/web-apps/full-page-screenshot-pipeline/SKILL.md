---
name: full-page-screenshot-pipeline
description: "Capture full-page and viewport screenshots of web pages for docs or portfolios on a machine without Chrome or Edge, and handle image limits (WebP 16383 px), cropping and compression. Use when \"make screenshots of the site\", generating portfolio images, a WebP encode fails on tall pages, or the browser pane shows stale screenshots after scrolling."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Full-page screenshots without a desktop browser

Use a headless shell, measure instead of trusting the pane, and size images for their use.

## When to use

- Automated screenshots are needed for a gallery or README.
- Screenshots come out blank, stale or too large.

## Procedure

1. Use Playwright with its bundled headless shell (`npx playwright install chromium`); no system browser is required.
2. Set viewport per target (375, 768, 1440) and wait for `networkidle` plus fonts (`document.fonts.ready`).
3. Full-page shots of tall pages: WebP max dimension is 16383 px; resize to a smaller width or save as JPEG, or crop to the top N px for previews.
4. For interactive panes, scroll with `window.scrollTo` and wait before capturing; verify layout with JS measurements rather than an image if the capture is stale.
5. Store originals out of git if large; commit compressed versions with dimensions in the filename or alt text.

## Pitfalls

- Regenerating tracked screenshots by accident during tests; restore them if not intended.
- Animated content captured mid-transition; disable animations for capture.

## Verification

- Images open, have the expected dimensions and file size budget.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer.
