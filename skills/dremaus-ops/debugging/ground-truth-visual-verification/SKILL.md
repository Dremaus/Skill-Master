---
name: ground-truth-visual-verification
description: "Before concluding that a rendering, UI or graphics fix works, verify the visible output (frame dumps, screenshots) instead of internal counters such as frames presented or draws issued. Use when metrics say \"it renders\" but the user says they never saw it, debugging graphics or UI pipelines, or when a fix is reported working from logs only."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: debugging
---

# Checking visible output before trusting counters

Counters prove activity, not correctness; look at the pixels.

## When to use

- Debugging graphics, video, UI or document rendering.
- Logs and the user disagree about what is on screen.

## Procedure

1. Define the expected visible result (what should appear, where).
2. Capture ground truth: frame dumps at intervals, screenshots, or rendered output files.
3. Compare with the expectation; describe what is actually visible.
4. Only then interpret counters and logs; note which ones correlate with visible success.
5. In reports, separate "visible result" from "internal metrics".

## Pitfalls

- Treating frame or texture counters as proof of rendered 3D.
- Accepting another agent's "works" without an image.

## Verification

- At least one capture showing the expected output is attached or referenced.

## Origin

Distilled from a long debugging effort on a GPU API translation layer running a console game on a laptop GPU, with test runs done in parallel by another model. Counters looked healthy while only 2D loading screens were ever visible; the user pointed it out and frame dumps confirmed it.
