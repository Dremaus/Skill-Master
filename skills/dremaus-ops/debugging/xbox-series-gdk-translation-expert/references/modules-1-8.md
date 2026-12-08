# Modules 1–8: 50-skill catalog

Status meanings:

- **adopt** — lawful, technically sound; use as a design/implementation reference.
- **adapt** — useful core, but must be limited to the user's own, already-decrypted
  content and to lawful interoperability.
- **reject** — DRM/sandbox/anti-tamper bypass, key handling, or wrong-generation
  material. Do not implement.

## Module 1 — System core

| # | Skill | Status | Note |
|---:|---|---|---|
| 01 | `gdk_init_orchestration` | adopt | `XGameRuntimeInitialize`, `XTaskQueueCreate`, map the Scarlett 16-thread profile onto a Windows thread pool. |
| 02 | `xbox_memory_topology_mapping` | adapt | Model 16 GB unified GDDR6 as host RAM/VRAM; no literal 10+6 split. Use placed/committed heaps and explicit budgets. |
| 03 | `game_core_sandbox_bypass` | **reject** | No sandbox/DRM/certificate bypass. Lawful alternative: a local offline profile for content the user owns. |
| 04 | `xvc_container_parser` | adapt | Parse manifests/metadata of already-decrypted user dumps. No AES keys, no decryption, no protection workarounds. |
| 05 | `fast_resume_state_handler` | adopt | Suspend/resume snapshots via file mapping; optional. |
| 06 | `xbox_audio_spatial_translation` | adopt | XAudio2/Project Acoustics → Windows Sonic/WASAPI/XAudio2.8. |
| 07 | `storage_direct_storage_proxy` | adopt | DirectStorage/BCPack/zlib; Windows `dstorage.dll` or compute-shader decompression. |

## Module 2 — System-call shims

| # | Skill | Status | Note |
|---:|---|---|---|
| 08 | `xuser_api_stubbing` | adopt | Local offline profile; return stable IDs/state; no Xbox Live dependency. |
| 09 | `xstore_license_emulator` | **adapt** | Serve an offline *owned* state only for the user's own copy. Do not spoof entitlements for content not owned. |
| 10 | `xsystem_hardware_info_shim` | adopt | Report Series X (Scarlett) consistently; avoid accidental Series S lower-detail paths. |
| 11 | `xgame_save_local_redirector` | adopt | Redirect saves to a local directory; atomic writes. |
| 12 | `xgame_streaming_stubbing` | adopt | `XGameStreamingIsStreaming` false; no remote-play optimizations. |
| 13 | `party_chat_network_isolation` | adopt | Offline/LAN loopback only; no Xbox Live. |
| 14 | `input_xinput_to_gamepad_mapper` | adopt | XInput/GameInput + SDL3; impulse-trigger haptics where the host supports it. |

## Module 3 — Graphics / D3D12.X

| # | Skill | Status | Note |
|---:|---|---|---|
| 15 | `d3d12x_custom_header_patcher` | adopt | Map `ID3D12DeviceX`/`ID3D12GraphicsCommandListX` to Agility SDK/Vulkan; Series X|S is `d3d12_xs.dll`, not `d3d12_x.dll`. |
| 16 | `rdna2_isa_to_spirv_recompiler` | adopt | XBCH/FSSM → RDNA2 ISA → SPIR-V (or DXIL); wave64 handling, BVH nodes. |
| 17 | `vrs_tier2_hardware_mapping` | adopt | Map console VRS/shading-rate images to `VK_KHR_variable_rate_shading`/D3D12 VRS. |
| 18 | `esram_vram_unified_addressing` | **adapt** | Series X|S has **no eSRAM** (that was Xbox One). Model GDDR6/UMA and GPU virtual addresses; `VK_MEMORY_ALLOCATE_DEVICE_ADDRESS_BIT_KHR`. |
| 19 | `sampler_feedback_translation` | adopt | Sampler feedback → streaming hints; D3D12 Ultimate or compute fallback. |
| 20 | `hdr10_auto_hdr_tone_mapper` | adopt | P2020/ST2084 passthrough or ACES/tonemap for SDR displays. |
| 21 | `descriptor_heap_aliasing_resolver` | adopt | Bindless/dynamic descriptor tables; no stale/invalid slots. |

## Module 4 — Binary engineering

| # | Skill | Status | Note |
|---:|---|---|---|
| 22 | `pe64_scarlett_header_deconstructor` | adopt | PE64 sections, `ImageBase`, subsystem, IAT; keep console-specific sections. |
| 23 | `ghidra_gdk_type_library_loader` | adopt | GDK types (`XUserHandle`, `XTaskQueueHandle`, COM-like interfaces) for Ghidra. |
| 24 | `capstone_gdk_call_tracer` | adopt | Find `MOV RAX,[IAT]`/`CALL RAX` patterns; hook points. |
| 25 | `xex_to_pe_converter_v2` | **reject** | `xex` is Xbox 360; Series X|S uses PE/GDK packages. No decryption or protected-container rebuild. |
| 26 | `iat_detours_hook_generator` | adopt | x64 trampolines for HLE/import hooks; keep unwind/CFG valid. |
| 27 | `anti_tamper_hypervisor_bypass` | **reject** | No anti-tamper/hypervisor/anti-cheat bypass. Emulate a legitimate environment only; do not defeat protections. |

## Module 5 — Low-level translation

| # | Skill | Status | Note |
|---:|---|---|---|
| 28 | `abi_calling_convention_fixer` | adopt | Stack alignment, SIMD/vectorcall differences, x64 ABI boundaries. |
| 29 | `page_guard_memory_hooker` | adopt | `PAGE_GUARD`/`PAGE_NOACCESS`, `STATUS_GUARD_PAGE_VIOLATION` for aliased/guarded pages. |
| 30 | `cache_coherency_emulator` | adopt | `clflush`/`clwb` → Vulkan/D3D12 barriers and explicit host/GPU visibility. |
| 31 | `atomic_64_bit_isa_translator` | adopt | `LOCK CMPXCHG16B`/64-bit atomics; GPU atomics where relevant. |
| 32 | `thread_affinity_scarlett_remapper` | adopt | Affinity/priority remap; P/E cores; don't starve the submit thread. |

## Module 6 — JIT/AOT & performance

| # | Skill | Status | Note |
|---:|---|---|---|
| 33 | `aot_shader_cache_builder` | adopt | Offline shader/PSO cache; no per-frame driver compiles. |
| 34 | `llvm_gdk_ir_translator` | adopt | LLVM IR → x86-64 host; `-O3`, `-march=native`, AVX2. |
| 35 | `pso_pipeline_state_deserializer` | adopt | Rebuild root signatures/PSOs from console blobs. |
| 36 | `multithreaded_command_buffer_repacker` | adopt | Compute/copy/direct queues; Vulkan timeline semaphores. |
| 37 | `dynamic_code_patcher_jit` | **adapt** | Only spin-lock/`PAUSE`/`YieldProcessor` performance patches; no anti-tamper/anti-cheat patching. |

## Module 7 — Telemetry & debugging

| # | Skill | Status | Note |
|---:|---|---|---|
| 38 | `gdk_api_call_logger` | adopt | JSONL: API, args, HRESULT, thread; bounded/rotating. |
| 39 | `vulkan_validation_layer_bridge` | adopt | D3D12 InfoQueue ↔ `VK_EXT_debug_utils`; VRAM leak visibility. |
| 40 | `unmapped_rva_resolver` | adopt | Crash RVA → PDB/symbol map; name the faulting GDK path. |
| 41 | `gpu_hang_watchdog` | adopt | Frame/fence timeout → dump state, reset device, recover. |
| 42 | `memory_leak_tracker_gdk` | adopt | Track `XMemAllocate`/`CreateResource`; callstacks; shutdown report. |

## Module 8 — Tooling & ecosystem

| # | Skill | Status | Note |
|---:|---|---|---|
| 43 | `xbox_dev_mode_uwp_launcher` | adopt | Dev-Mode packaging/signing for your own apps; not a DRM path. |
| 44 | `moonlight_sunshine_stream_optimizer` | **optional** | Streaming PC→Xbox; not a GTA VI FPS fix. |
| 45 | `gamepad_virtual_bus_driver` | adopt | ViGEmBus/virtual Xbox pad; optional input convenience. |
| 46 | `wine_proton_gdk_layer` | adopt | Linux/Proton shims; cross-platform builds. |
| 47 | `shader_spirv_cross_automation` | adopt | DXIL/SPIR-V/HLSL/GLSL conversion; no vendor-only ISA leakage. |
| 48 | `firmware_dump_structure_extractor` | **adapt/legal review** | Prefer public GDK headers/SDK. Do not extract or redistribute proprietary system DLLs from firmware. |
| 49 | `automated_shim_generator` | adopt | Generate stubs from public headers; log every call; default S_OK only where safe. |
| 50 | `xbox_series_compatibility_matrix_builder` | adopt | Scan binaries for GDK imports/RDNA2/DRM/D3D12 version; estimate runnability. |

## Rejected items — explicit policy

Do **not** implement: `03 game_core_sandbox_bypass`, `25 xex_to_pe_converter_v2`,
`27 anti_tamper_hypervisor_bypass`. They involve sandbox/DRM/anti-tamper bypass,
key handling, or the wrong console generation. The project uses only the user's
own, already-decrypted dumps and never circumvents protections.

## Mapping to the project plan

- **M1:** 01, 02, 05, 06, 07, 08, 10, 11, 15, 22.
- **M2:** 21, 26, 28, 32, 36, 37.
- **M3:** 16, 17, 19, 20, 33, 34, 35, 47.
- **M4:** 18, 29, 30, 31, 42.
- **M5:** 38, 39, 40, 41, 49, 50.
