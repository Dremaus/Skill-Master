---
name: tool-outcome-integrity
description: "Make an assistant's statements match what its tools really did: HTTP errors from connectors are failed tool results, not success text, and answers that report service state (no new mail, I checked, saved) are held back when no tool ran. Use when logs say ok=true but nothing changed, when an answer claims it checked mail or a shop with zero tool calls, or when adding a hallucination guard to a streaming chat."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: llm-apps
---

# Tool outcome integrity

## When to use

- Logs for the turn show no tool calls, yet the answer reports service state.
- Weaker models answer status questions from memory or from earlier summaries in the conversation.
- Streaming already put the invented text on screen before any check ran.
- The agent claims a write succeeded; the external system shows nothing.
- Tool logs mark the call ok while the model itself mentions a conflict or error.
- Guards that count actions (did the agent act?) are fooled by error text.

## Procedure

1. Detect turns that should verify: a connector or browser tool is available and the question is about current service state.
2. Hold the stream for such turns until either a tool result exists or the final text is checked; do not emit tokens first and retract later.
3. Classify the final text with patterns for done claims (sent, created), read claims (I checked, I looked) and status claims (0 new, nothing new, no changes, no unread).
4. If the turn ran no tool and the text matches, retry once with an instruction to call the tool first.
5. If the retry still ran no tool, replace the answer with an honest message: nothing was checked, try again or choose another model. Never show the invented status.
6. Add tests for streaming and non-streaming paths with a fake model that answers without tools.
7. Connector errors: find where tool results are classified as success (the generic tool runner) and where each connector turns HTTP responses into text.
8. Return a structured failure (ok=false, kind=http_<status>, service name, short message) for any status >= 400; do it once in the shared HTTP layer if connectors share one.
9. Make the action counter and any hallucination guard ignore failed calls.
10. Keep the error text visible to the model so it can retry correctly (for example re-read the file to get a fresh version id after a 409).
11. Test with a fake API returning 409 for a write: result ok=false, log ok=false, action not counted.

## Pitfalls

- Only checking done claims: status phrases ("0 new orders") are the common failure.
- Counting a tool call that returned an error as verification (see connector-error-as-tool-failure).
- Applying the guard to pure chat without tools, which blocks normal answers.
- Converting errors to exceptions that abort the whole chat turn.
- Hiding the error from the model, which then repeats the same failing call.
- Fixing one connector while the shared layer still swallows statuses.

## Verification

- A recorded turn that previously showed an invented status now shows the honest message.
- Tests fail on the old code and pass on the new one.
- A write that returns 409 shows ok=false in logs and is not counted as an action.
- The model's next step reacts to the failure (re-read and retry) in a recorded run.

## Origin

Distilled from two days of supervising an AI assistant product built mostly by coding agents (a lead Claude session, autonomous code tasks and OpenCode sessions), with deployments to a small VPS. Examples are generalised: no hosts, accounts, keys or user data from the original sessions.
