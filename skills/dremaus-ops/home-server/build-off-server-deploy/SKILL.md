---
name: build-off-server-deploy
description: "Avoid building containers on a small production VPS: build in CI or locally, ship the image (registry or docker save/load), deploy without compiling, and keep swap and cache in check. Use when a VPS \"ran out of memory during build\", deploy hangs at npm install on the server, the host was OOM-killed, or you plan a server with little RAM."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Build off the server, deploy images

Small servers run images; they do not compile them.

## When to use

- Deploys run `docker build` or `pnpm build` on a 2-8 GB server.
- A build on the server crashed the host.

## Procedure

1. Move the build to CI (push to a registry) or to a developer machine (`docker save | ssh host docker load`).
2. Add a deploy flag such as `DEPLOY_NO_BUILD=1` so the server path only pulls/loads and recreates.
3. If the server must build in an emergency, add swap first (`fallocate -l 4G /swapfile`, `mkswap`, `swapon`, fstab) and prune build cache after (`docker builder prune`).
4. Measure real memory per container (`docker stats --no-stream`) and size the server from that, with headroom.
5. After an OOM crash, reboot via the provider panel, then check `journalctl -k | grep -i oom` to confirm.

## Pitfalls

- Two swap files (`/swapfile` and `/swap.img`) after an installer plus manual setup; keep one.
- Cleaning Docker with `prune -a --volumes` deletes data volumes; never run it on a server with state.

## Verification

- A deploy completes without a compiler or package manager running on the server.
- Memory peak during deploy stays below the limit.

## Origin

Distilled from a VPS outage caused by building images on the production host, fixed by local builds plus image load.
