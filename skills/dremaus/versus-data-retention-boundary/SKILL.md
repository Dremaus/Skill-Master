---
name: versus-data-retention-boundary
description: Keep assistant calls stateless unless a product explicitly needs history. Use when reviewing save flags, conversation ids or retention.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus data retention boundary

## When to use

- A service call sets save or a conversation id.
- A privacy review asks how long prompts are kept.
- A model provider stores request data.

## Inputs

- Profile save policy and provider retention.
- Conversation rules.
- Deletion path.

## Procedure

1. Force save false for service tokens.
2. Reject conversation ids from applications.
3. Store only usage metadata in the app.
4. Document provider retention and a deletion contact.
5. Test that no conversation row is created.
6. Keep a short log retention window.

## Guardrails

- No hidden memory for service calls.
- No prompt in backups.
- No cross-user history.

## Verification

- Conversation count stays zero after a service call.
- Usage rows contain no content.
- Retention and deletion are documented.

## Output

Retention statement, save policy and the zero-history test.
