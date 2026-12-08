---
name: private-ghcr-images-on-server
description: "Let a server pull private GitHub Container Registry images safely: a read-only token, login via stdin, where credentials are stored, and what to do if the token leaks. Use when \"docker pull ghcr.io ... unauthorized/denied\", setting up auto-update from private repos, choosing between public and private packages, or when a GHCR token was pasted somewhere it should not be."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Pulling private GHCR images on a server

A narrow `read:packages` token, entered without echo, stored root-only, and rotated on any exposure.

## When to use

- Images are private and a server must pull them unattended.
- Pulls fail with `denied` or `unauthorized`.

## Procedure

1. Create a token with only `read:packages` (fine-grained or classic), owned by the account that owns the packages.
2. On the server, read it without echo and log in via stdin: `read -rs T; echo "$T" | docker login ghcr.io -u <user> --password-stdin; unset T`.
3. Check where it was stored (`~/.docker/config.json` of the user running the updater); make it readable only by that user.
4. Make sure the prompt order in your script is clear: ask for the username first and label the token prompt, so the token is not typed into the wrong field.
5. Test with `docker pull ghcr.io/<owner>/<image>:latest` and in the updater.
6. If the token appears in chat, a screenshot, shell history or logs, revoke it immediately, create a new one and clear the history (`history -d` or edit the file).

## Pitfalls

- `gh` CLI tokens without `read:packages` cannot list packages; that is a scope issue, not a missing package.
- Packages created by CI default to private; linking them to the repo controls visibility.
- Putting the token in a compose file or a committed `.env`.

## Verification

- `docker pull` works as the updater user.
- The token has only package read scope.
- No token string appears in history or logs (`grep -c` count is 0).

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. A confusing login prompt once led to a token being pasted into chat; it was revoked and replaced.
