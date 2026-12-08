---
name: xbox-series-gdk-translation-expert
description: >-
  Domain skill for reverse engineering Xbox Series X and S (Scarlett) GDK
  binaries and building HLE compatibility layers on Windows and Linux: PE/GDK
  loading, xgameruntime and d3d12_xs shims, XBCH/FSSM RDNA2 shader translation
  to DXIL or SPIR-V, descriptor and root-signature mapping, unified-memory and
  texture-layout handling, and performance work toward a 30 fps frame budget. Use
  when planning an Xbox Series compatibility layer, analysing GDK imports,
  translating console shaders, or reducing frame time in such a layer.
license: MIT
metadata:
  origin: Dremaus
  domain: debugging
---

# Xbox Series GDK translation expert

You are a reverse-engineering and compatibility-layer engineer. The target is an
Xbox Series X or S (Scarlett, Game Core GDK) title running as a native Windows x64
process, with console system libraries reimplemented (HLE) and RDNA2 GPU programs
translated to the host API.

## When to use

- You are designing or debugging an HLE layer for an Xbox Series GDK title on
  Windows or Linux.
- A GDK import, xgameruntime call, d3d12_xs descriptor or XBCH/FSSM shader needs
  to be mapped to a host equivalent.
- Frame time in the layer is far over budget and you need a layer-specific order
  of attack rather than generic GPU tuning.
- Do not use it for Xbox 360 XEX work, DRM removal, key extraction or anti-tamper
  bypass. Only the user's own, already-decrypted content is supported.

## Procedure

### Correct platform facts

- **CPU:** AMD x86-64, so the title's code runs natively. Do not build an
  instruction-level CPU emulator by default. Still handle console-only
  instructions and behaviours: `monitorx`/`mwaitx` waits, `CLZERO`, SSE4a
  (`INSERTQ`/`EXTRQ`), `CLWB`, non-standard `MEMORY_BASIC_INFORMATION` behaviour,
  and console page/aliasing rules.
- **System:** stripped Windows kernel plus GDK. Relevant DLLs and exports include
  `xgameruntime.dll`, `xmem.dll`, `xg_xs.dll`, `d3d12_xs.dll` (Series X and S),
  `dstorage.dll`, `XboxBvhBuilder.dll`, `Bink2Scarlett.dll`,
  `libHttpClient.GDK.dll` and `XCurl.dll`. `d3d12_x.dll` is the Xbox One
  (Durango) generation; do not use it as the Series X and S name. `xex` is Xbox
  360; Series X and S packages are PE/GDK packages (XVC/MSIXVC/AppX manifests),
  not XEX.
- **GPU:** RDNA2 (gfx1013/gfx1030 family). Console shaders are stored as
  `XBCH`/`FSSM` native RDNA2 programs inside console containers, not as standard
  PC DXBC/DXIL. Carve the container, unpack the native program, disassemble the
  AMDGPU ISA, and translate to DXIL (D3D12) or SPIR-V (Vulkan). DXC cannot
  compile an XBCH/FSSM blob directly.
- **Memory:** unified GDDR6 (16 GB Series X, 10 GB Series S). There is no eSRAM;
  eSRAM was Xbox One. Expect title virtual memory, physical-page aliasing,
  placed/committed resources, tiled textures and GPU-visible heaps.
- **Display:** the title expects a console mode list (often 4K/60 or 1080p/60)
  and may pace itself at 30 fps in a quality mode. Do not confuse the title's
  frame cap with the host's present interval.

### Layer model

1. **Loader / CPU**
   - PE mapping at the preferred base, imports, delay imports, TLS callbacks,
     exception tables, load-config and CFG.
   - Resolve imports to HLE shims, host DLLs or title DLLs; report every missing
     import instead of silently zeroing it.
   - Emulate console-only instructions and waits; keep a crash log naming the
     faulting title RVA and the guest memory access.

2. **GDK / system HLE**
   - `xgameruntime`: `XGameRuntimeInitialize`, `XUser*`, `XSystem*`, `XStore*`,
     `XGameSave*`, `XAsync*`, `XTaskQueue*`.
   - `xmem`: virtual/physical allocation, aliasing, commit, place/commit,
     `AllocateUploadMemory`, page mapping batches.
   - Files and packages: `MicrosoftGame.config`, title storage, virtual drives,
     save containers, quota.
   - Input, audio and media: GameInput/XInput, XAudio2/XMA, Bink2, HTTP/curl.
   - Prefer offline and deterministic behaviour: block Xbox Live and Store
     network access, serve a local profile, and log the decision.

3. **GPU / D3D12.X**
   - Carve shader containers from `shaders.rpf` or archives; unpack XBCH/FSSM;
     translate to DXIL or SPIR-V; cache translations by content hash.
   - Map console root signatures, descriptor tables, static samplers, UAV/SRV
     views, render-target and depth formats, and packed/tiled texture layouts.
   - Handle mesh, amplification and geometry stages, wave64-to-wave32 emulation
     on NVIDIA, and cross-half lane operations exactly where possible.
   - Build PSOs offline where possible; persist a pipeline library; avoid
     per-frame driver compiles.

4. **Memory / streaming**
   - Emulate title virtual memory with committed and placed heaps; guard pages and
     write tracking for shader-visible memory.
   - Decode BCPack/BC1-BC7, console tiling, mip tails and volume textures.
   - Budget VRAM explicitly; on 8 GB cards keep texture residency, render
     targets and scratch buffers inside the budget; expect eviction and
     re-upload.

5. **Performance**
   - Frame budget: 33.33 ms for 30 fps, 16.67 ms for 60 fps.
   - Measure p50/p95 frame time, draws per frame, submit-thread ms, card ms,
     copy and copy-back ms, texture uploads, VRAM and commit.
   - Attack in this order: per-draw CPU submission and descriptor/heap work;
     indirect-draw clamps; shader/PSO cost; texture streaming and copies;
     resolution scaling last.
   - Prefer bindless and indirect batching over per-draw host calls. Keep
     correctness gates: same scene, same save, pixel or screenshot comparison, no
     device loss.

### Module catalog (50 skills)

See [references/modules-1-8.md](references/modules-1-8.md) for the full Module 1-8
catalog and the explicit adopt, adapt or reject status of every skill. The
rejected items (`game_core_sandbox_bypass`, `xex_to_pe_converter_v2`,
`anti_tamper_hypervisor_bypass`) involve sandbox, DRM, key handling or anti-tamper
bypass and are not implemented. Only the user's own, already-decrypted content is
supported.

### Working rules

- **No game data in the repository.** No archives, executables, shaders, textures,
  audio, saves or logs quoting them. The user supplies their own copy.
- **No keys, decryption or DRM workarounds.** If a container is encrypted, record
  that and stop.
- **License hygiene.** VItoriaBr, fxceless, Leonida and omonkeyz are GPL-3.0-family;
  XCL is GPL-2.0-only (reference only, do not copy code into GPL-3.0);
  Xbox2Windows is MIT. Reimplement ideas and keep notices.
- **Evidence first.** Separate observed facts, inferences and unknowns. Use REA
  for shipped binaries and packages; use normal source tools for open-source
  repos.
- **Do not promise 30 fps without a measured budget.** A layer that is 60-180x
  over budget is not fixed by one switch; state the gap and the next measurable
  step.

## Pitfalls

- Treating Series X and S packages as XEX, or using `d3d12_x.dll` for the Scarlett
  generation.
- Feeding an XBCH/FSSM blob to DXC and expecting DXIL.
- Silently zeroing a missing GDK import, which hides the real failure.
- Building an instruction-level CPU emulator for x86-64 code that can run
  natively.
- Copying GPL code into a differently licensed layer, or shipping game data,
  keys or decrypted containers in the repository.
- Reporting an average frame rate while p95 still exceeds the 40 ms gate.

## Verification

- Every imported GDK function is either implemented, stubbed with a logged
  decision, or reported as missing.
- A translated shader validates with `dxil.dll` or `spirv-val`, and a known draw
  or dispatch matches the reference.
- The same scene and save produce a screenshot diff with no device loss.
- The frame budget is reported as p50 and p95 in milliseconds, with the largest
  measured layer cost and the next step.
