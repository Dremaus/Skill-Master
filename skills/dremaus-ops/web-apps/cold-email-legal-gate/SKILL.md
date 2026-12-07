---
name: cold-email-legal-gate
description: "Add an explicit legal-basis gate to an outreach or cold-email tool so nothing is sent until the operator confirms the legal basis (consent or another basis allowed in their jurisdiction), with unsubscribe handling and a breaking-change note. Use when building or reviewing a cold-email/lead outreach app, when asked \"can this tool send emails to leads\", or when adding sending features to a CRM."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: web-apps
---

# Legal-basis gate for commercial e-mail outreach

Sending is off until a human confirms the legal basis; the code enforces it, not the documentation.

## When to use

- An app can send marketing or B2B e-mails to people who did not sign up.

## Procedure

1. Add a config flag such as `OUTREACH_LEGAL_BASIS_CONFIRMED`, default false; with false, the send path refuses and logs why.
2. Show the state in the UI and at startup (warning), so the operator knows sending is blocked.
3. Require an unsubscribe link and honour unsubscribes before every send; store suppression by address hash.
4. Record per campaign who confirmed the basis and when.
5. Mark the change BREAKING in the PR (existing installs stop sending until confirmed).
6. Leave the legal decision to the owner and a lawyer; the tool only enforces that a decision was made. In Poland, commercial e-mail typically needs prior consent under telecommunications and electronic-services law; do not claim compliance.

## Pitfalls

- Demo or seed data that sends real e-mails.
- Unsubscribe endpoints that require authentication.

## Verification

- Test: with the flag false, the send endpoint returns an error and no message is queued.
- Unsubscribe works without login and blocks later sends.

## Origin

Distilled from building and hardening several small web apps (PWAs, static sites, an outreach tool and admin panels) for a single developer. An outreach app got the gate off by default; it was listed as an owner decision after legal confirmation.
