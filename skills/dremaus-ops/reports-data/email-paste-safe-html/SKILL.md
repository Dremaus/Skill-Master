---
name: email-paste-safe-html
description: "Format reports and tables so they stay intact when pasted into Gmail or Outlook: inline styles, simple tables, no grid/flex, no external CSS or scripts, small images. Use when \"after pasting into the e-mail everything falls apart\", preparing an e-mail body from an HTML report, or sending a summary that must look the same in Outlook. Includes a linter."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Report content that survives pasting into e-mail

E-mail clients understand old HTML: tables and inline styles.

## When to use

- An HTML report or chart summary is pasted into an e-mail.

## Procedure

1. Build the e-mail version separately from the web version.
2. Use `<table>` with inline `style` attributes; no `<style>` blocks, no classes relied on, no flex/grid, no position.
3. Fonts: system fonts; widths in px up to about 600.
4. Charts: static PNG images with alt text, or attach the PDF; no SVG or scripts.
5. Run `node scripts/email-html-lint.mjs email.html` to find unsupported constructs.
6. Send a test to yourself and open it in the client the recipient uses.

## Scripts

- `scripts/email-html-lint.mjs`: flags e-mail-unsafe HTML: style/script/link tags, flex/grid/position, CSS variables, SVG and external fonts.

## Pitfalls

- Copying from a rendered web page brings layout CSS that e-mail clients drop.
- Dark mode clients invert colours; avoid text in images.

## Verification

- Linter clean; test e-mail looks correct in the target client.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback.
