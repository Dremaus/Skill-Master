---
name: masked-secret-input
description: "Design steps where a user provides a secret to a script or agent without it entering chat, command lines, history or logs: masked prompts, environment variables read by scripts, file-based secrets with tight permissions, and clean-up. Use when a task needs an API token, password or key from the user, \"where do I paste the token\", or when writing setup scripts that ask for credentials."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: security-privacy
---

# Letting users enter secrets without exposing them

The secret goes from the user's keyboard to the process, never through the conversation.

## When to use

- A script or agent needs a credential the user holds.

## Procedure

1. Tell the user not to paste the secret into chat.
2. PowerShell: `$env:TOKEN = Read-Host -MaskInput "Token"`, run the tool, then `Remove-Item Env:TOKEN`.
3. bash: `read -rs TOKEN; export TOKEN; <tool>; unset TOKEN`.
4. Scripts read the secret from the environment or a file with mode 600; they never echo it, and they disable tracing (`set +x`) around it.
5. Label prompts clearly and in the right order (username first, then secret) so the secret is not typed into the wrong field.
6. For agents: ask the user to set the variable in their own terminal; verify presence (set/unset) without printing it.

## Pitfalls

- `bash -x` debugging of a script that handles tokens.
- Passing secrets as command-line arguments (visible in process lists and history).

## Verification

- The secret appears in no file other than its store, and no transcript or log.

## Origin

Distilled from sessions where tokens, keys and personal data came close to, or did, end up in chat, screenshots or logs.
