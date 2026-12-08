---
name: polish-copy-slogan-check
description: "Find and rewrite generic slogan constructions in Polish marketing copy (\"X, nie Y\", \"nie X, tylko Y\", \"to nie X - to Y\"), repeated facts and contradictions between sections, with a detector script. Use when reviewing a Polish landing page or portfolio that \"sounds AI-generated\", \"unslop the copy\", or before publishing Polish product descriptions."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Removing slogan patterns from Polish product copy

State what the product does; do not define it by what it is not, and say each fact once.

## When to use

- Polish site copy feels templated.
- Several sections repeat the same claims.

## Procedure

1. Run `node scripts/slogan-scan.mjs <html-or-md files>`; it lists contrast slogans, sentences repeated across files and very long sentences.
2. Rewrite each slogan as a concrete statement: who uses it, what it does, one limit.
3. Deduplicate: each fact appears in one place; other sections link to it.
4. Check facts against the product (a claim in one section must not contradict another).
5. Read aloud on a phone-width layout; tables must not scroll sideways.

## Scripts

- `scripts/slogan-scan.mjs`: detects Polish contrast slogans, repeated sentences and overlong sentences in text, HTML or Markdown files.

## Pitfalls

- Replacing slogans with other slogans.
- Removing honest limits ("does not connect to X") that help users.

## Verification

- Detector reports no slogan patterns.
- A reviewer finds no repeated or contradictory facts.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. A portfolio page had about ten "X, nie Y" sentences and facts repeated two or three times.
