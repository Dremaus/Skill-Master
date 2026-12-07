---
name: non-avx-cpu-compatibility
description: "Check and handle old x86 CPUs without AVX/AVX2 (first-generation Intel Core, old Atoms) when installing Node, Bun-based CLIs, coding agents or containers, and prove compatibility in CI with a QEMU CPU model probe. Use when a binary dies with \"Illegal instruction\", when targeting an old laptop as a server, or when someone asks \"will this run on a CPU without AVX\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Running modern tooling on CPUs without AVX

Detect the CPU feature set, pick baseline builds, and add a CI probe that runs the real binary under an emulated old CPU.

## When to use

- A server or kiosk is an old machine and you will install CLIs or container images on it.
- A tool crashes immediately with `Illegal instruction (core dumped)`.

## Procedure

1. On the target, read flags: `grep -o -w -E "avx|avx2|sse4_2|popcnt" /proc/cpuinfo | sort -u` and `grep -m1 "model name" /proc/cpuinfo`.
2. If `avx2` is missing, prefer packages that publish a baseline build (for example a `linux-x64-baseline` asset) and install scripts that detect the flag; avoid single-file binaries compiled for x86-64-v3.
3. For Node apps, standard Node builds run without AVX; native addons and some prebuilt binaries may not. Test the actual image.
4. Add a CI probe: run the binary under `qemu-x86_64 -cpu Westmere` (user-mode QEMU from a recent distro image) and assert it starts and prints its version; add a control that runs an AVX2 instruction and must fail, so the probe proves it can detect the problem.
5. If the probe fails, the fix is a baseline build: switch the job and the install to the non-AVX asset (for example `linux-x64-baseline`, an x86-64-v1/v2 build, or the distro package), rerun the probe, and never "fix" CI by removing the probe.
6. Record the result in the deployment docs (which tools are verified on the non-AVX target and at what version).

## Pitfalls

- Assuming a tool works because the container image starts: test the specific command path.
- A probe without a negative control can pass even when emulation silently exposes AVX.
- Pinning to an old version that happens to work, without a note, breaks the next upgrade.

## Verification

- CI job shows the tool version printed under the Westmere model and the AVX2 control failing as expected.
- On the target, the tool runs a real command (not only `--version`).
- A failing probe leads to a baseline build being used, not to the probe being removed.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. The target laptop had no AVX, so coding agents and app images were proven with a QEMU Westmere probe before rollout.
