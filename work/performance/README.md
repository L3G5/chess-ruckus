# WebGL performance checks

Run each command separately from the repository root with the same machine load and browser build.

```sh
node work/performance/perf.mjs --baseline
node work/performance/perf.mjs
node work/performance/perf.mjs --check
```

Pass one or more set names (`court`, `medieval`, `modern`) to narrow a run. The harness uses `work/qa/browser.mjs`, an ephemeral loopback Vite server and the installed Playwright Chromium. Browser profiles and Vite data stay in the ignored `.cache/` directory. The app source stays untouched.

The baseline restores full-scene rendering at the original resolution and all solid wooden support panels through an in-memory Vite transform. Both paths run the current models, animation code, camera, prop selection and timing. The benchmark uses a fixed seed (3747), a 1280 × 800 viewport and the normal-speed e4 and exd5 clips. It skips bot search and audio. Each move advances by the actual elapsed time at each requestAnimationFrame callback. The frame rate measures completed draw intervals until the clip runs out. The separate landing time includes a blocking pixel read to finish all queued work and checks restoration of the original resolution.

## What changed

- The board keeps its color buffer. During a performance on a slow renderer, stationary bystanders hold their idle poses. Each moving actor, prop and cast shadow contributes to a projected screen rectangle. The current and previous footprints and changed square highlights are redrawn together using their 3D meshes, lighting and depth test. Actors outside this rectangle skip both the camera and shadow passes.
- During automatic close-ups, the slow path limits the longer drawing-buffer dimension to 510 pixels. It returns to the original pixel ratio on landing or when the player resumes manual control. Fast devices continue full-resolution rendering. The small partner board follows its original path.
- The shared wooden frame omits 14 triangles that were fully buried in the next support layer. Those triangles covered almost the whole board seven times. The raised profiles, inlays, uppermost panels and Festival frame stay intact.

## Visual verification

The pixel check explicitly exercises the slow path. After each optimized draw it reads the RGBA buffer, swaps in the original solid frame, re-renders the same posed objects with no culling or scissor, then compares every channel. Both renders share the same drawing-buffer size. This isolates stale pixels, clipped gestures and lost shadows. It does not measure the quality difference between a scaled close-up and full resolution.

On Chromium with SwiftShader, the combined changes matched the reference byte-for-byte in 66 frames. Each set covered a knight move with changing highlights, a pawn move with a tilted and zoomed camera, and a tracking capture. The shared board also passed six orbital and six low-angle shots.

## Timings

The initial 18-pose profile on a 896 × 683 drawing buffer showed the bottleneck in WebGL. Ebony spent 2.14 ms submitting about 401,500 triangles across 229 draw calls, with a median interval of 257 ms. Medieval and Modern took 327 and 301 ms per frame. The software renderer still has to redraw the entire view during camera tracking, on changes to the board and on landing.

In a paired real-time run using Chromium with ANGLE Vulkan SwiftShader, e4 lasted 1.01 seconds and exd5 lasted 2.32 seconds. The frame rate excludes the final synchronized landing. Local software rasterization varies with host load. These measurements describe one run and make no prediction about physical GPUs.

| Set | Clip | Full fps | Adaptive fps | Median interval before → after | Longest interval before → after | Adaptive landing |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Ebony | e4 | 3.3 | 26.1 | 322 → 35 ms | 336 → 88 ms | 228 ms |
| Medieval | e4 | 2.9 | 25.4 | 337 → 36 ms | 352 → 79 ms | 291 ms |
| Modern | e4 | 3.1 | 25.8 | 322 → 36 ms | 354 → 95 ms | 259 ms |
| Ebony | exd5 | 3.7 | 9.1 | 253 → 96 ms | 315 → 188 ms | 246 ms |
| Medieval | exd5 | 3.3 | 7.6 | 294 → 109 ms | 358 → 246 ms | 294 ms |
| Modern | exd5 | 3.4 | 7.8 | 266 → 105 ms | 343 → 231 ms | 343 ms |

Each ordinary move drew 26–27 frames at the original pixel ratio of 1, up from 3–4 frames. Tracking drew 18–22 frames at a ratio of 0.569, up from 8–9 frames at full resolution. The stage returned to the original ratio after all six clips.
