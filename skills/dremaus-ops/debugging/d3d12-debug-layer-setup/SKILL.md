---
name: d3d12-debug-layer-setup
description: "Turn on the Direct3D 12 debug layer, GPU-based validation and DRED on Windows to get actionable errors for device removal (DXGI_ERROR_DEVICE_HUNG/REMOVED), including installing Graphics Tools and proving the layer is active. Use when a D3D12 app reports device removed 0x887A0005/0x887A0006, when GBV must be set up, or when SDKLayers DLLs are missing."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: debugging
---

# Enabling the D3D12 debug layer and GPU-based validation

Install the tools, enable the layers in code before device creation, and prove they are active from the log.

## When to use

- A D3D12 application or translation layer hits device removal.

## Procedure

1. Install the Windows optional feature: `DISM /Online /Add-Capability /CapabilityName:Tools.Graphics.DirectX~~~~0.0.1.0` (elevated); check that `D3D12SDKLayers.dll` exists.
2. Before creating the device: `D3D12GetDebugInterface` -> `EnableDebugLayer()`; for GBV `ID3D12Debug1::SetEnableGPUBasedValidation(TRUE)`.
3. Enable DRED (auto-breadcrumbs and page fault reporting) via `ID3D12DeviceRemovedExtendedDataSettings` to get the faulting VA and last operations.
4. Log a line at startup that confirms each layer is on, and read the info queue messages to a file.
5. Expect large slowdowns under GBV; use shorter scenes.
6. Interpret: a page fault at VA 0 with a resource that has unmapped tiles points to residency/tiling issues.

## Pitfalls

- Enabling the layer after device creation (no effect).
- Running GBV runs without confirming it engaged.

## Verification

- Log shows debug layer/GBV/DRED enabled; device removal now reports a reason and breadcrumbs.

## Origin

Distilled from a long debugging effort on a GPU API translation layer running a console game on a laptop GPU, with test runs done in parallel by another model.
