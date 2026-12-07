---
name: fleettech-assistant-alarm-context
description: Build minimal alarm context for an explanation. Use when a Fleet Tech alarm is sent to the assistant.
license: MIT
metadata:
  origin: Dremaus
  app: fleet-tech
---

# Fleet Tech alarm context

## When to use

- An alarm is selected for explanation.
- The report has a code and state.
- The user wants a plain-language summary.

## Inputs

- Alarm code, state, unit type and timestamp.
- Graph alarm nodes.
- Redaction rules.

## Procedure

1. Keep the alarm code, state and generic unit type.
2. Remove vessel name, IMO, serial numbers, addresses and coordinates.
3. Replace identifiers with stable tokens if correlation is needed.
4. Explain only what the code and state support.
5. Ask for a missing field instead of guessing.

## Guardrails

- No vessel-identifying data.
- No location.
- No command suggestion.

## Verification

- The payload has no identifier fields.
- The explanation uses the supplied code.
- Missing data is explicit.

## Output

Alarm explanation and the redacted payload example.
