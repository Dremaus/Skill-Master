---
name: leaked-secret-response
description: "What to do the moment a token, key or password appears where it should not (chat, screenshot, photo, messaging app, shell history, CI log, commit): revoke, replace, clean, verify, and record without repeating the value. Use when \"I pasted my token into the chat\", a tunnel or API token is visible in a photo, an agent printed credentials, or a scanner flags a committed secret."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: security-privacy
---

# Responding to a leaked secret

Assume it is compromised: rotate first, clean second, verify third.

## When to use

- A secret value was exposed anywhere outside its secure store.

## Procedure

1. Do not repeat the value in your reply or notes.
2. Revoke or rotate it at the issuer now (token page, tunnel delete and recreate, key regeneration).
3. Replace it where it is used and confirm the service works with the new one.
4. Clean exposure points you control: shell history (`history -d <n>` / edit the file), logs, commits (rewrite only with owner approval; rotation matters more), chat messages if deletable.
5. Verify the old secret no longer works.
6. Record: what leaked (type, not value), when, where, rotation done, follow-up (for example change the prompt or script that caused it).

## Pitfalls

- Cleaning history but not rotating.
- Rewriting public git history before rotating.

## Verification

- Old credential rejected; new one works; history count of the value is 0.

## Origin

Distilled from sessions where tokens, keys and personal data came close to, or did, end up in chat, screenshots or logs. A tunnel token was pasted into a terminal that appeared in a photo, and a registry token was typed into the wrong prompt; both were revoked and replaced.
