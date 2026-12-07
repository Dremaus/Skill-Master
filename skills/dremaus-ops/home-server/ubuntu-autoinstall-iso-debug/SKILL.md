---
name: ubuntu-autoinstall-iso-debug
description: "Diagnose and fix a custom Ubuntu Server autoinstall ISO that fails on real hardware: checksum errors, empty offline bundles, missing installer network, wrong target disk, stray boot entries. Use when an autoinstall or cloud-init ISO \"fails during installation\", \"install_fail\", \"checksum verification failed\", apt exit 100 in the installer, or works in a VM but not on an old laptop with legacy BIOS."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Ubuntu autoinstall ISO debugging

A repeatable loop for turning a failing autoinstall ISO into one that installs on the target machine, by reading the installer evidence instead of guessing.

## When to use

- A custom autoinstall ISO stops with an error screen or drops to a shell on the target machine.
- The install works in QEMU but fails on old hardware (legacy BIOS, odd NICs, Wi-Fi only).
- The user can only send photos of the screen or copy logs from the USB stick.

Not for:

- Choosing a Linux distribution or partition layout for a new project.

## Procedure

1. Collect evidence first: `/var/log/installer/subiquity-server-debug.log`, `curtin-install.log` and the crash file under `/var/crash`. If the user can only photograph the screen, ask for the last 30 lines of the log on tty2 (`tail -n 30 ...`), not a summary.
2. Classify the failure: (a) media integrity (md5sum/checksum mismatch after you modified the ISO), (b) payload (offline bundle empty or incomplete), (c) network (apt or docker download in `late-commands` with no route), (d) storage (installer picked the wrong disk or asked interactively).
3. Media integrity: after remastering, regenerate `md5sum.txt` for every file you changed, or the casper check reports "checksum verification failed".
4. Payload: list the bundle inside the ISO (`xorriso -osirrox on -indev x.iso -ls /bundle`) and assert every expected image/archive is present and non-empty before burning.
5. Network: run `ip -br link` in the installer shell. If only wired NICs are visible and the machine has no cable, use phone USB tethering (shows up as `usb0`/`enx...`) or ship packages offline. Do not assume a Wi-Fi repeater gives the installer internet.
6. Storage: replace interactive storage with `storage: layout: name: direct, match: size: largest` (or a serial match) so the internal disk is chosen, never the USB stick.
7. Remove test-only boot entries (for example a QEMU-specific menu item) from the ISO meant for physical media.
8. Re-test the ISO in QEMU with the same firmware mode (SeaBIOS for legacy BIOS) before the user writes it to USB again.

## Pitfalls

- Declaring a root cause from one symptom: verify with the log line that proves it.
- Telling the user to retry the same ISO without a change: every retry must carry one fix and one hypothesis.
- Misidentifying hardware from memory: read `lspci -nn` before naming the Wi-Fi or NIC chipset.
- Writing USB media needs elevation on Windows; hand the user a tool (Rufus, dd) and exact settings instead of failing silently.

## Verification

- QEMU install with the final ISO reaches first boot and the first-boot marker file exists.
- On the target, `systemctl --failed` is empty and the app smoke test passes.
- The ISO checksum you give the user matches the file they write.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. The real failures were a stale md5sum.txt, an empty bundle and an installer without network.
