---
name: role-scope-regression-check
description: "Test that owners, managers and guests see exactly the sites/devices their role grants, after any auth or key change, with a scope matrix test. Use when \"the owner should see all units immediately\", \"the manager selected all units but sees only one\", after migrating keys or adding roles, or reviewing access tokens per site."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Checking role scopes in multi-site apps

A matrix of role x site x action, asserted in tests and checked once live.

## When to use

- Users report missing or extra sites in their view.
- Keys or roles were migrated.

## Procedure

1. Write the matrix: roles (owner, manager, crew, guest), sites, actions (read, control, admin).
2. Find where scope is computed (key metadata, token claims, server filter) and which value wins when several apply.
3. Add tests per cell, including "owner sees all sites without selecting them".
4. Check old keys: after a format change, old keys may need renewal; detect and tell the user.
5. Verify live with a test key per role.

## Pitfalls

- A key limited to one site explaining a "bug" (check the key before the code).
- Owner scope checks that only accept a specific key type.

## Verification

- All matrix tests pass; live check matches.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site.
