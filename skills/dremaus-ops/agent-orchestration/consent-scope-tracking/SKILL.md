---
name: consent-scope-tracking
description: "Record exactly what the owner approved (\"merge and deploy everything green\", \"you may write to that device\") and apply it only to that scope and time, including conditions such as a phone call or confirmation. Use when the owner says \"scal i wdróż\", \"you have my consent\", approves keys or production changes, or when deciding whether earlier approval covers a new action."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: agent-orchestration
---

# Tracking the scope of owner consent

Consent has a quote, a scope, a time and conditions; anything outside it needs a new yes.

## When to use

- An owner approves merges, deploys, writes or secrets in chat.
- A new action resembles something approved before.

## Procedure

1. Quote the approval verbatim with the time.
2. Write its scope: which PRs, which systems, which actions, and what it explicitly does not cover.
3. Note conditions (CI green, phone confirmation with someone, a test window).
4. Before each action, check it is inside the scope; if not, ask.
5. When forwarding approval to another agent, include the quote and the scope, never a paraphrase that widens it.
6. In the report, list actions taken under each approval.

## Pitfalls

- "Deploy everything" approval being used for device or firmware changes.
- Skipping a stated condition (for example a call) and reporting it later.

## Verification

- Each production action in the log maps to a quoted approval.

## Origin

Distilled from an owner who coordinates several coding agents (Claude sessions, OpenCode, other models) across many repositories and reviews their reports from a phone. Merge-and-deploy approvals never covered on-board device changes or app releases, and a merge once happened without a required phone confirmation.
