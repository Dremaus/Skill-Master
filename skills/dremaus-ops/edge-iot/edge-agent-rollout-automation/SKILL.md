---
name: edge-agent-rollout-automation
description: "Replace manual per-device steps (installing an agent, opening a tunnel, registering keys) with an automated, idempotent enrolment flow that a non-technical owner can trigger, with server-side key authorisation and a status view. Use when \"this has to be done manually on every unit, automate it\", rolling out an agent to a fleet, or when a rescan/enrol button fails on some devices."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Automating agent rollout to many field devices

One trigger per device, idempotent steps, server authorises, status visible, rollback per device.

## When to use

- Each new device needs the same manual commands.
- An enrol or rescan flow works on some devices and not others.

## Procedure

1. Write down the manual steps and which need device access, server access or owner approval.
2. Make the device-side script idempotent (safe to rerun) and versioned; it reports progress to the server.
3. Server authorises the device key automatically when the request is signed by an enrolment token the owner created (scoped, expiring).
4. Show status per device: pending, authorised, tunnel up, data flowing.
5. Handle partial failure: rerun resumes; old sessions are replaced only with consent.
6. Test on one device, then roll out; keep a manual fallback documented.

## Pitfalls

- Reusable enrolment keys with no expiry.
- Overwriting a working tunnel with a new one that collides on ports.

## Verification

- A second run on an enrolled device changes nothing.
- A new device goes from trigger to data flowing without manual commands.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. Per-unit tunnel and agent setup moved from manual commands to an enrolment flow triggered from the phone app.
