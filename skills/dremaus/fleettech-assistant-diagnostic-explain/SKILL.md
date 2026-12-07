---
name: fleettech-assistant-diagnostic-explain
description: Explain a diagnostic report or alarm in plain language without control. Use when a Fleet Tech user asks what a report means.
license: MIT
metadata:
  origin: Dremaus
  app: fleet-tech
---

# Fleet Tech diagnostic explain

## When to use

- A diagnostic report is open.
- The user clicks explain.
- The assistant profile is read-only.

## Inputs

- Report text with addresses and identifiers removed.
- Alarm code and state.
- Graph read-only nodes.

## Procedure

1. Explain the reported symptom and code in plain Polish.
2. Separate observation from hypothesis.
3. Suggest a read-only check, never a command.
4. State what data is missing.
5. Keep the answer short and mark it as a draft.

## Guardrails

- No command, write or Modbus action.
- No gateway address or vessel identifier.
- No promise that the diagnosis is certain.

## Verification

- The answer contains no command.
- No address or serial number.
- The report facts match the input.

## Output

Plain explanation and one safe read-only next step.
