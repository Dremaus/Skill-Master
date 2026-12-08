---
name: chart-wheel-pinch-zoom
description: "Implement zoom on time-series charts that behaves like map apps: mouse wheel zooms around the cursor, pinch zooms around the fingers on phones, drag pans, with clamped limits and a reset. Use when \"add zoom to the charts\", the zoom jumps to the start instead of the cursor, pinch does not work on mobile, or pointer capture throws on synthetic events. Includes the zoom math with tests."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Cursor-anchored wheel and pinch zoom for charts

Keep the data value under the cursor fixed while the scale changes.

## When to use

- Interactive charts in reports or dashboards need zoom.

## Procedure

1. Track the visible domain [min, max] in data units.
2. On wheel: factor = exp(-deltaY * k); new domain from `scripts/zoom-math.mjs` `zoomAt(domain, anchorValue, factor, limits)` so the anchor stays under the cursor.
3. On pinch: anchor = midpoint of the two pointers; factor = previous distance / current distance.
4. On drag: shift the domain by the pixel delta converted to data units; clamp to data extent.
5. Use pointer events; wrap `setPointerCapture` in try/catch; set `touch-action: none` on the chart only.
6. Provide a reset button and a minimum span (for example 1 minute).

## Scripts

- `scripts/zoom-math.mjs`: pure functions zoomAt, pan and clamp for a numeric domain, used by wheel, pinch and drag handlers.

## Pitfalls

- Zooming around the domain centre (feels wrong).
- Blocking page scroll everywhere with `touch-action: none` on the body.

## Verification

- Unit tests: anchor value maps to the same pixel before and after zoom; limits respected.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. Report charts had to zoom like the app: hover and scroll on desktop, pinch on the phone.
