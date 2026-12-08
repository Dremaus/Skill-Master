---
name: qemu-iso-install-smoke-test
description: "Test an installer ISO end to end in QEMU before anyone burns it to USB: unattended install, first boot, service health and smoke test, with timeouts that are not fooled by slow emulation. Use when asked to \"test the ISO in a VM\", \"run the install in QEMU\", validate an autoinstall image, or when a VM test fails with timeouts and you must decide if the payload or the emulator is at fault."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# QEMU ISO install smoke test

Run the ISO the way the target will run it, collect the first-boot evidence over the serial console or SSH, and separate emulator artifacts from real defects.

## When to use

- A new or remastered installer ISO must be validated before physical install.
- A VM install test failed and you need to know whether the image is broken.

## Procedure

1. Create a fresh qcow2 disk the size of the target disk class and boot the ISO with the same firmware mode as the target (`-bios` SeaBIOS for legacy, OVMF for UEFI).
2. Use `-nographic -serial mon:stdio` or `-serial file:serial.log` so installer and boot output is captured to a file you can read.
3. Give the VM enough RAM and at most half of the host cores; never run two TCG (non-KVM) VMs at the same time on the same host.
4. After install, boot from the disk only and wait for the first-boot marker (for example `/var/lib/<app>/first-boot.done`) via SSH with a forwarded port (`-nic user,hostfwd=tcp::2222-:22`).
5. Run the same smoke test the real server runs (HTTP status per site, `docker compose ps` healthy count).
6. If it times out, read the serial log: if cloud-init finished and services are only slow, treat it as an emulator artifact and raise the timeout once; if a unit failed, it is a real defect.

## Pitfalls

- Parallel TCG VMs contend for CPU and blow `docker compose up --wait` timeouts, which looks like a payload failure.
- systemd service output often does not reach the serial console; read the journal over SSH instead.
- Old QEMU builds can crash (SIGSEGV) on modern JIT workloads such as Node; use a recent QEMU (for example from a current Debian image).

## Verification

- Serial log shows the install finished and the machine rebooted into the installed system.
- Smoke test result is captured to a file and quoted with PASS/FAIL counts.
- Any timeout is explained by evidence (log line), not by assumption.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures. A VM test once failed 27 of 27 smoke checks because two emulated VMs shared 8 cores; the image itself was fine.
