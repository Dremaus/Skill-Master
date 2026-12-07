---
name: versus-streaming-and-timeouts
description: Stream assistant output without breaking errors or timeouts. Use when a product needs SSE, live text, or a long-running model call.
license: MIT
metadata:
  origin: Dremaus
  app: versus
---

# Versus streaming and timeouts

## When to use

- A UI needs token streaming.
- A call may exceed the HTTP timeout.
- An error arrives after the first streamed byte.

## Inputs

- SSE format and client parser.
- Timeout budget.
- Error event shape.

## Procedure

1. Set connect, read and total timeouts explicitly.
2. Retry only before the first byte is sent.
3. Send an error event and a terminating event on failure.
4. Let the client abort and stop the upstream call.
5. Do not save partial text as a complete answer.
6. Test a mid-stream error and a client abort.

## Guardrails

- No silent retry after partial output.
- No hanging connection after the client leaves.
- No error text with internal details.

## Verification

- A stream test receives ordered chunks.
- A mid-stream error is visible to the client.
- An aborted request stops within the timeout.

## Output

Stream behaviour, timeout values and error-event evidence.
