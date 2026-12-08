---
name: modbus-address-verification
description: "Map documentation addresses (00001, 10001, 30001, 40001 notation, PLC memory maps) to protocol addresses and function codes correctly, and verify with live reads before trusting them. Use when Modbus reads return zeros or wrong values, integrating a PLC or energy device over Modbus TCP, or translating a register list from a manual. Includes a converter."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: edge-iot
---

# Verifying Modbus addresses and function codes

Off-by-one and wrong function code are the usual bugs; prove each mapping with a read that changes when the device changes.

## When to use

- Integrating a Modbus device from a register table.
- Reads look plausible but never change.

## Procedure

1. Convert notation: `node scripts/modbus-address.mjs 40001` -> function code 3 (holding), protocol address 0; `00513` -> coils FC1 address 512.
2. Check the device memory map: some PLCs place outputs at an offset (for example coils from 512), so address 0 is a different area.
3. Read the value, change the device state (switch, set point) and read again; a mapping is confirmed only when the value follows.
4. Record data type, scaling and byte/word order per register.
5. Keep write function codes disabled until reads are verified and the owner approves control.

## Scripts

- `scripts/modbus-address.mjs`: converts between 5/6-digit Modbus reference notation and function code plus zero-based protocol address, in both directions.

## Pitfalls

- Initial zero reads mistaken for "off".
- 32-bit values with swapped words.

## Verification

- Each mapped point changed when the physical state changed.

## Origin

Distilled from building a remote monitoring and control platform for a fleet of boats: field controllers behind NAT, a cloud relay, per-unit gateways and an owner who tests on site. PLC outputs were at coil address 512, not 0; zero reads at 0 were misleading.
