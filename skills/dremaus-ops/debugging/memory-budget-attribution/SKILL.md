---
name: memory-budget-attribution
description: "Decide whether out-of-memory, device removal or slowdowns are caused by a leak in your component or by the workload exceeding the machine, by measuring your component's share of memory against the total committed. Use when a heavy app collapses after minutes, \"is it our leak or not enough RAM/VRAM\", or when OOM appears on a smaller machine than the target platform."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: debugging
---

# Attributing memory exhaustion: environment or bug

Measure peak committed memory, your overhead, and the machine budget before blaming code.

## When to use

- A workload designed for a bigger machine runs on a smaller one.
- Memory grows until failure.

## Procedure

1. Record peak dedicated (GPU) and shared/system memory, and available system memory over time.
2. Measure your component's own allocations (counters, heaps) and compute its share of the total.
3. Compare total demand with the machine budget (RAM + VRAM).
4. If your share is small and total demand exceeds the budget, report environmental exhaustion and the options (lower settings, streaming, more memory).
5. If your share grows without bound, it is a leak: find the allocation site.
6. Do not ship "fixes" that free memory unsafely to fit a too-small machine.

## Pitfalls

- Calling it a leak because memory rises; caches legitimately grow.
- Time-based releases that free resources still in use.

## Verification

- A table: total peak, budget, component share, conclusion.

## Origin

Distilled from a long debugging effort on a GPU API translation layer running a console game on a laptop GPU, with test runs done in parallel by another model. A console title committing about 23 GB on a 16 GB RAM plus 8 GB VRAM laptop was shown to be environmental; the layer overhead was under 2 %.
