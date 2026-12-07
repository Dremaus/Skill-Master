---
name: offline-apt-dependency-bundle
description: "Build an offline bundle of Debian/Ubuntu packages (with the full dependency closure resolved against the target base system) for installers or machines without internet. Use when the target has no network during install, \"PreDepends: systemd-sysv but it is not going to be installed\", apt-get download misses dependencies, or packaging Docker/wpasupplicant for an offline ISO."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Offline apt package bundles for installers

Resolve dependencies against the same base the target has, then test the install offline.

## When to use

- Packages must be installed without internet.
- An offline install fails on dependency resolution.

## Procedure

1. Start from a container of the exact target release and the same installed base (for a server ISO, the minimal server package set).
2. Resolve the closure there: `apt-get install --download-only --no-install-recommends <pkgs>` with an empty cache, then collect `/var/cache/apt/archives/*.deb`.
3. Create a local repo (`dpkg-scanpackages . /dev/null | gzip > Packages.gz`) and point apt to it in the installer (`deb [trusted=yes] file:/cdrom/pool ./`).
4. Test offline in a VM with networking disabled.
5. Prefer online install with tethering if building a correct offline base is not possible; offline bundles are a fallback.

## Pitfalls

- Resolving against a full desktop container gives a closure that misses packages the minimal target lacks.
- Container filesystem quirks (xattrs, whiteouts) when exporting a base for resolution.

## Verification

- Offline VM install completes and the packages run.

## Origin

Distilled from operating a small Docker Compose server and a VPS, where these mistakes happened at least once. An offline bundle failed on systemd-sysv because dependencies were resolved against the wrong base; the online path with tethering was used instead.
