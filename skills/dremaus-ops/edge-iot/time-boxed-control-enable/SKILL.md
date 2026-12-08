---
name: time-boxed-control-enable
description: "Design remote control features for physical equipment so control is off by default, enabled per device by an authorised owner for a limited time, reset after deploys, audited, and blocked by default in guest roles. Use when adding write/control actions (lights, pumps, climate) to a monitoring app, when the owner asks for \"full control\" mode, or reviewing whether a control path is safe."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Time-boxed enabling of remote control

Read-only is the default; control is a short, logged window that the owner opens.

## When to use

- A monitoring system gains actuation.

## Procedure

1. Classify actions by risk (comfort, safety-relevant, critical); never expose critical ones remotely.
2. Add a per-device control session: owner enables for N minutes; the server enforces expiry.
3. Reset sessions on deploy/restart (fail closed) and tell the owner they must re-enable.
4. Log every command with actor, target, value and result; show the log in the app.
5. Role checks: guests see state, crew controls comfort groups, owner enables sessions.
6. Confirm the effect by reading back state; show "no confirmation" when it does not change.

## Pitfalls

- A UI toggle without server enforcement.
- Testing control on live equipment without the owner present.

## Verification

- Commands are refused outside a session; logs show actor and result; expiry works.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Control of lights, ventilation and pumps was added in stages behind an owner-enabled session that resets after each deploy.
