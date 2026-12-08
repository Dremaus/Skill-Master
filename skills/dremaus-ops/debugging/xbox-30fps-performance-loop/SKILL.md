---
name: xbox-30fps-performance-loop
description: >-
  Structured diagnostic loop for Xbox Series compatibility layers and heavy
  30 fps workloads: frame-time breakdown, CPU/GPU classification, shader/PSO
  warm-up, resolution and present tuning, memory streaming, threading,
  translation-layer hotspots, host and thermal checks, and a 30 fps verification
  protocol. Use when diagnosing low FPS, reducing frame time, or deciding whether
  a 30 fps target is reachable on the current hardware.
license: MIT
metadata:
  origin: Dremaus
  domain: debugging
---

# Xbox 30 fps performance loop

This is a diagnostic and optimisation loop, not a promise of 30 fps. Measure first
(modules 01-10), then pick the module that matches the narrowest bottleneck, and
after every change run modules 91-100.

## When to use

- A compatibility layer or port runs far below its frame budget and you need an
  evidence-based order of attack.
- You must decide whether 30 fps is reachable on the current GPU, CPU and host.
- Frame-time spikes, shader compilation stalls, texture streaming or present
  latency dominate the profile and you need one change at a time.
- Do not use it to justify patching game logic, DRM, anti-cheat or console
  security. Only the user's own lawful copy and the runtime/HLE side are in scope.

## Procedure

### Hard rules

- Do not patch the game to bypass logic, DRM, anti-cheat or platform security.
- Modify the runtime, HLE or host; change the game only with permission and only
  in the user's own copy.
- One change per cycle, with a correctness gate; report p50, p95 and 1% low, not
  only the average.
- 30 fps means 33.3 ms p50 and p95 at or below 40 ms. 60 fps means 16.7 ms.
- Do not claim a global optimum without exhausting the search space; promote the
  best measured safe variant.

### Module 1 - Profiling and bottlenecks (01-10)

`frame_time_breakdown_profiler`, `cpu_gpu_bound_classifier`,
`stall_and_spinlock_detector`, `first_frame_vs_steady_state_split`,
`subtitles_and_ui_tick_isolator`, `io_and_decompression_stall_tracer`,
`shim_overhead_counter`, `present_flip_latency_audit`,
`thermal_power_throttle_detector`, `regression_benchmark_harness`.

### Module 2 - Shaders, compilation, PSO (11-20)

`hot_shader_compile_eliminator`, `persistent_shader_cache_enabler`,
`pso_creation_batcher`, `redundant_state_bind_eliminator`,
`shader_permutation_deduplicator`, `compute_to_graphics_queue_balancer`,
`full_screen_quad_overdraw_reducer`, `shader_instruction_simplifier`,
`async_pipeline_warmupper`, `shader_cache_invalidation_guard`.

### Module 3 - Resolution, scaling, quality (21-30)

`internal_render_resolution_scaler`, `temporal_upscaler_integrator`,
`dynamic_resolution_target_30fps`, `shadow_map_resolution_capper`,
`volumetric_cloud_and_fog_throttler`, `ambient_occlusion_tier_downgrader`,
`anti_aliasing_cost_optimizer`, `post_processing_pass_pruner`,
`reflection_probe_update_throttler`, `aspect_and_window_scaling_fixer`.

### Module 4 - Synchronisation, swapchain, input (31-40)

`present_mode_selector`, `vsync_half_refresh_trap_fixer`,
`max_frame_latency_tuner`, `frame_pacer_30fps_stabilizer`,
`gpu_fence_granularity_optimizer`, `borderless_fullscreen_mode_enabler`,
`cursor_and_overlay_hook_minimizer`, `audio_thread_sync_decoupler`,
`input_polling_nonblocking_fix`, `frame_time_spike_absorber`.

### Module 5 - Memory, allocations, transfers (41-50)

`per_frame_heap_allocation_eliminator`, `custom_arena_pool_allocator`,
`staging_buffer_ring_buffer`, `redundant_cpu_gpu_readback_remover`,
`texture_streaming_budget_limiter`, `mipmap_and_anisotropy_scaler`,
`buffer_suballocation_packer`, `unused_resource_evictor`,
`memory_alignment_and_padding_fixer`, `vram_overcommit_detector`.

### Module 6 - Multithreading and CPU (51-60)

`work_stealing_thread_pool`, `main_thread_workload_offloader`,
`lock_free_queue_replacer`, `false_sharing_cache_line_fixer`,
`p_core_e_core_scheduler`, `thread_priority_and_affinity_tuner`,
`batch_command_recording`, `background_asset_prefetcher`,
`tick_rate_decoupler`, `idle_and_sleep_precision_timer`.

### Module 7 - Geometry, visibility, world (61-70)

`frustum_culling_enabler`, `occlusion_culling_optimizer`,
`lod_distance_bias_adjuster`, `draw_call_instancing_batcher`,
`mesh_triangle_budget_clamping`, `particle_and_fx_emitter_capper`,
`physics_substep_reducer`, `ai_and_npc_update_throttler`,
`animation_bone_lod_scaler`, `distant_detail_culler`.

Module 7 is mostly game-side. Without lawful modding of the user's own copy you
can only observe it; do not patch logic or anti-cheat.

### Module 8 - Translation layer / GDK (71-80)

`hot_path_shim_inliner`, `verbose_logging_throttler`,
`handle_and_id_lookup_fastpath`, `struct_layout_direct_mapper`,
`async_callback_dispatcher_fastpath`, `save_and_profile_io_cache`,
`network_and_presence_stub_fastpath`, `api_call_batch_coalescer`,
`exception_and_seh_storm_eliminator`, `compatibility_flag_minimizer`.

### Module 9 - System, drivers, hardware (81-90)

`gpu_driver_clean_and_current_check`, `windows_game_mode_and_hags_tuner`,
`high_performance_power_plan_enabler`, `background_app_and_overlay_killer`,
`display_refresh_rate_aligner`, `storage_speed_and_fragmentation_check`,
`dual_channel_ram_and_xmp_check`, `thermal_paste_and_fan_curve_check`,
`external_monitor_mux_switch_check`, `os_visual_effects_trimmer`.

### Module 10 - Agent loop and verification (91-100)

`pareto_bottleneck_prioritizer`, `one_change_at_a_time_protocol`,
`p1_p5_percentile_fps_tracker`, `visual_diff_sanity_checker`,
`stability_and_crash_watchdog`, `preset_profiles_generator`,
`config_rollback_snapshotter`, `scene_stress_test_rotator`,
`soak_test_30fps_verifier`, `final_optimization_changelog_builder`.

### Execution protocol

1. Modules 01-10: measure frame time and classify CPU, GPU, shim, present and
   thermal costs.
2. Pareto (91): pick the one to three largest costs in milliseconds.
3. Target module: shaders/PSO (M2), then memory (M5), present (M4), shim (M8),
   threads (M6), resolution (M3), and finally the game side (M7, observation
   only).
4. After each change: 92 (one change), 93 (p50/p95/1% low), 94 (visual diff),
   95 (stability), 96 (profiles), 97 (rollback), 98 (scenes), 99 (soak), 100
   (changelog).
5. Gate: 30 fps p50, p95 at or below 40 ms, no image regression, no device loss.

### Project baseline mapping

- Runtimes seen in this work: VItoriaBr, fxceless, AnyXboxX.
- Observed baseline: 0.2-1 fps on an RTX 4060 8 GB; 4.8-5.4 fps on an RTX 4070
  Super (AnyXboxX); 6 fps on an RTX 5060 Ti (VItoriaBr).
- Largest logged costs: 250-760 ms copies, 100-270 ms textures, 93-443 ms
  copy-back, 0-2708 ms heap pass, 1400-2844 dropped draws (pipelines), 7 GB of
  textures with about 23k waiting.
- Order: shader/PSO precompilation, then streaming/VRAM, CPU submit,
  present/fullscreen, host/power.

## Pitfalls

- Optimising the average frame rate while p95 and 1% low still stutter.
- Changing several flags at once, then being unable to attribute the gain.
- Treating a shader-compile stall as a GPU throughput problem.
- Chasing resolution scaling before fixing copies, heap passes or dropped draws.
- Patching game logic or anti-cheat to gain frames. Stop and report instead.

## Verification

- A frame-time trace with p50, p95 and 1% low for the same scene and save.
- A before/after table of the one change made, with a rollback snapshot.
- Visual diff against the reference screenshot; no device loss in a soak run.
- A written verdict: reachable, not reachable, or needs a larger hardware change,
  with the next measurable step.
