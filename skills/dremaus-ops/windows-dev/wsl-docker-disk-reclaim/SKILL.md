---
name: wsl-docker-disk-reclaim
description: "Recover a full C: drive caused by Docker Desktop's WSL2 virtual disk growing, safely and with the owner's consent for destructive steps. Use when \"disk C is full\", the docker_data.vhdx is huge, Docker builds fail with no space left, or compacting the vhdx \"barely helped\"."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: windows-dev
---

# Reclaiming disk space used by Docker Desktop on Windows

Measure first, prune with consent, then shrink the virtual disk; volumes hold data.

## When to use

- Low disk space on Windows with Docker Desktop installed.

## Procedure

1. Measure: `docker system df -v` and the size of the vhdx under `%LOCALAPPDATA%\Docker\wsl`.
2. Remove what is clearly disposable: build cache (`docker builder prune`), dangling images. Ask before `docker system prune -a --volumes`; volumes can contain data.
3. Shrink the disk: Docker Desktop Troubleshoot -> "Clean up data", or `wsl --shutdown` then `Optimize-VHD`/diskpart compact (needs the file not in use).
4. Check free space again and record what was removed.
5. Move large build work to CI if this repeats.

## Pitfalls

- diskpart attach fails while Docker or WSL is running; stop them first.
- Deleting the vhdx loses all images and volumes.

## Verification

- Free space increased and Docker starts and runs a container.

## Origin

Distilled from agent sessions on a Windows 11 laptop using Git Bash, PowerShell, Python and Node side by side, where the same mistakes cost hours more than once.
