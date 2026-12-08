---
name: secret-free-diagnostics
description: "Investigate servers, containers and gateways without dumping environment variables, .env files, tokens or keys: use presence checks, hashes, counts and purpose-built status endpoints. Use when debugging auth failures, checking whether a token is configured, reading container config, or when a classifier blocked listing token variables."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: security-privacy
---

# Diagnosing systems without reading secrets

Ask yes/no and fingerprint questions, not "show me the value".

## When to use

- Diagnosing configuration that includes credentials.

## Procedure

1. Presence: `[ -n "$VAR" ] && echo set || echo missing` inside the container.
2. Equality without disclosure: compare `sha256sum` prefixes of the configured value and the expected one.
3. Counts: `grep -c "^KEY=" .env` instead of `grep KEY .env`.
4. Prefer status endpoints or workflows that report health without secrets.
5. Avoid `env`, `printenv`, `docker inspect` (shows env), `cat .env`, `bash -x` in shared output.
6. If a secret is printed by accident, follow the leaked-secret response and tell the owner.

## Pitfalls

- Tool output pasted into PRs or chat often ends up public.
- Reading a value from a screenshot (0/O confusion) and using it; verify by fingerprint instead.

## Verification

- Diagnostic transcript contains no secret values.

## Origin

Distilled from sessions where tokens, keys and personal data came close to, or did, end up in chat, screenshots or logs. Gateway tokens were once printed during debugging and had to be rotated; later checks used presence and hash prefixes only.
