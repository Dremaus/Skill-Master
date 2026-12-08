---
name: headless-wifi-netplan-server
description: "Bring a laptop-turned-server online over Wi-Fi with netplan so it survives reboots, with power saving off and the IP visible at login. Use when a home server has no Ethernet, \"netplan wifi not working\", \"No access points defined\", Wi-Fi drops after reboot, or the user must type the configuration on the server console themselves."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: home-server
---

# Wi-Fi on a headless Ubuntu server with netplan

A short, typo-resistant netplan procedure for Wi-Fi servers, written for a user typing on the physical console.

## When to use

- The server has only Wi-Fi at its final location.
- You cannot SSH in yet and the user types commands on the console.

## Procedure

1. Identify the interface and driver: `ip -br link`, `lspci -nnk | grep -A3 -i net` (do not guess the chipset).
2. Ensure `wpasupplicant` is installed (it must be in the ISO or installed while wired/tethered).
3. Write the whole file in one step, for example `sudo nano /etc/netplan/60-wifi.yaml`, with `wifis: <if>: dhcp4: true, access-points: "<ssid>": password: "<psk>"`; `netplan set` must define access-points before `dhcp4` or it fails with "No access points defined".
4. `sudo chmod 600 /etc/netplan/*.yaml` then `sudo netplan generate && sudo netplan apply`.
5. Disable Wi-Fi power saving (NetworkManager `wifi.powersave = 2` or `iw dev <if> set power_save off` in a systemd unit) so the server does not drop off the network.
6. Show the IP at login (motd snippet with `ip -4 -br addr`) so the user can read it without commands.
7. Reboot once and confirm the address comes back.

## Pitfalls

- Long one-liners typed by hand get typos (missing spaces or quotes); give short lines and ask for a photo of the file before applying.
- The user types the Wi-Fi password themselves; never ask them to paste it into chat.
- A DHCP address can change; suggest a DHCP reservation on the router but treat it as a router change that needs consent.

## Verification

- `ip -4 -br addr show <if>` shows an address after a reboot.
- `ping -c3 1.1.1.1` and DNS resolution work.
- Power save is reported off.

## Origin

Distilled from a migration of several small web apps from a rented VPS to an old laptop running Ubuntu Server with Docker Compose, where these steps were worked out after real failures.
