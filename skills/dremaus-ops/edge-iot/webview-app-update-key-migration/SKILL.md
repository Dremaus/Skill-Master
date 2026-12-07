---
name: webview-app-update-key-migration
description: "Make \"check for update\" and other native features work in a WebView-wrapped mobile app when credentials live in the web part (localStorage) and the web origin changes. Use when an Android wrapper app cannot update itself, native screens lack the API key the web app has, users must reinstall after a domain move, or the app opens the website instead of itself."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Updates in WebView wrapper apps

Native code must get credentials from the WebView explicitly and survive origin changes.

## When to use

- A wrapper app mixes native screens with a web app.
- An update or login breaks after moving the web app to a new host.

## Procedure

1. Find where the key lives (WebView localStorage for origin X).
2. Bridge it: native code reads it via a JS interface or the web app posts it to native on login.
3. On origin change, migrate storage (read from the old origin once, write to the new) or ask the user to log in again with a clear message.
4. Keep update downloads authenticated; do not make release endpoints public to work around a missing key.
5. If installed versions cannot update themselves, provide a one-time manual install path.

## Pitfalls

- Making APK endpoints public as a shortcut.
- Testing only fresh installs, not upgrades from an old version.

## Verification

- Upgrade from the previous released version updates through the app.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site.
