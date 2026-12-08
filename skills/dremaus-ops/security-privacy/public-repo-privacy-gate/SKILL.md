---
name: public-repo-privacy-gate
description: "Before pushing to a public repository, generalise examples and run an automated privacy gate: secrets, IP addresses outside documentation ranges, personal paths, e-mails, hostnames, customer data and a local deny-list of private terms that is itself never committed. Use when publishing notes, skills, docs or code distilled from private work, open-sourcing a project, or when asked to \"make sure nothing private goes into the public repo\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: security-privacy
---

# Privacy gate before publishing to a public repository

Generalise by default, scan mechanically, keep the private deny-list private.

## When to use

- Content derived from private projects goes public.

## Procedure

1. Generalise while writing: `<host>`, `example.com`, documentation IPs (192.0.2.x, 198.51.100.x, 203.0.113.x), `<user>` in paths, generic roles instead of names.
2. Keep a local deny-list (client names, hostnames, unit IDs, personal names) outside the repository and pass it to the scanner via an environment variable.
3. Run the scanner on the files to publish and on commit metadata (author and committer e-mails).
4. Add the scanner to CI with generic rules (no deny-list there) and a secret scanner such as gitleaks.
5. Fix findings by generalising, not by allow-listing real values.
6. Run the scan before every push.

## Pitfalls

- Committing the deny-list itself (it lists exactly what must stay private).
- Screenshots and binary files bypass text scanners; review them manually.

## Verification

- Scanner and secret scan pass locally (with deny-list) and in CI.

## Origin

Distilled from sessions where tokens, keys and personal data came close to, or did, end up in chat, screenshots or logs. This repository's operational skills were written from private chat history and gated this way.
