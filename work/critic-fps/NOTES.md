# What makes a Chess Ruckus move stutter

On Chromium's software renderer the expensive work was drawing the 3D scene. At 4% of a Modern exd5 capture, the game submitted its pose and render commands in 5.5 ms. Finishing that draw took 172.4 ms in total. The camera and shadow passes submitted 803,482 triangles. At 49% the closer camera showed fewer bystanders and submitted 284,320 triangles. Submission took 3.6 ms and the draw finished in 68.2 ms.

These numbers include a one-pixel read that waits for queued rendering. They measure the effect of rendering on this host, with browser and driver overhead. They do not isolate GPU execution or predict the performance of a phone. No C++ build was tested. A language change alone gives little reason to expect those triangles, shader work and shadow passes to become cheaper.

## Two changes worth trying

1. Keep the Bughouse partner canvas between draws and let the existing slow-renderer path redraw changed areas. A 317 × 299 partner canvas used to redraw all 32 pieces during every animation frame. It could cost much more than a 776 × 579 main board already drawing a small region. Both boards retain their cameras, materials, mesh detail, depth, blending and lights.
2. Allow a partial repaint when only the square hints change. Keep the bystanders at the same resting time while the cursor enters, moves and leaves. Include both sets of painted squares. Require a stationary view, unchanged art revision and no actors moving on either frame. A change of cast, layout, camera or completed gesture still forces a full redraw. The change holds the idle pose during pointer movement on slow renderers. This removes small jumps in resting poses with each new highlight.

The prototypes live in [variants.mjs](variants.mjs). The shared production sources remain untouched by these probes. The partner path needs a preserved WebGL drawing buffer. That can carry a memory or compositing cost even on a fast device because the context attribute is chosen at creation. The timing probes use the same preserved contexts for both paths to isolate redraw work. The original non-preserved context was also profiled separately in `profile-first.log` during concurrent workload.

## Results

Chromium headless, ANGLE Vulkan SwiftShader, 1280 × 800 viewport at device scale 1. Paired warm medians in milliseconds. Six timed draws per path and fixed pose, alternating the order. The source was the working tree including the human cast revisions, with the original Stage, Repaint, Show and StoryStage from `4d89989`. The capture position was 1.e4 d5. The ordinary move started with a full board.

| Scene | Reference | Partner and hints | Triangles before | Triangles after |
|---|---:|---:|---:|---:|
| Modern partner e4 at 20% | 121.5 | 18.5 | 465,752 | 92,782 |
| Modern partner e4 at 70% | 123.2 | 6.3 | 465,752 | 17,794 |
| Ebony partner e4 at 20% | 100.3 | 13.8 | 211,012 | 48,340 |
| Ebony partner e4 at 70% | 98.3 | 6.9 | 211,012 | 15,258 |
| Modern d4 to e4 hover | 240.8 | 42.1 | 802,242 | 5,024 |
| Ebony d4 to e4 hover | 217.1 | 39.9 | 398,218 | 5,024 |
| Modern wide e4 at 20% | 27.4 | 26.9 | 165,008 | 165,008 |
| Modern exd5 at 4% | 172.4 | 169.3 | 803,482 | 803,482 |
| Modern exd5 at 49% | 68.2 | 69.5 | 284,320 | 284,320 |

Live runs used the game session's animation loop, normal speed and no audio. The first run started on the reference path. The second reversed the order. The two values in each cell are the two runs. The callback rates include the callback submitting the landing pose. The final wait for queued rendering was recorded separately. Callback rates cannot confirm how many frames were displayed by a physical monitor.

| Modern live scene | Reference callbacks/s | Partner and hints callbacks/s |
|---|---:|---:|
| Simultaneous local Bughouse e4 and d4 | 5.6, 6.8 | 20.0, 19.7 |
| Main e4 with an away bot moving | 7.4, 11.5 | 22.9, 22.7 |
| Sweep across 12 squares | 4.3, 4.4 | 17.9, 18.0 |
| Standard e4 | 27.1, 27.3 | 27.1, 26.1 |
| Standard exd5 | 11.0, 11.3 | 10.9, 11.2 |

While both boards were busy, the median callback interval with an away bot went from 142.6 and 141.7 ms to 33.5 and 35.8 ms. The first bot pair chose different legal openings. The second pair both chose e4. The controlled simultaneous local moves used identical openings and seeds throughout. Full-board landings remained expensive. On the single Modern board the final waits ranged from 234 to 250 ms.

An extra experiment culled individual leaves of the bystanders' scene graphs. At 49% of exd5 it saved around 5.6% of the submitted triangles in Modern and 1.2% in Ebony. The median Modern frame still took 69.3 ms. This adds complexity for little measurable benefit. The `hold` sketch was set aside because the camera follows the performers in captures and changes to the bystanders' idle time would need separate visual validation.

## Pixel checks

- The first Modern run compared 48 frames against immediate full redraws, including the partner e4 and exd5, main e4 and exd5, an automatically zoomed knight, a tilted view, marker movement and landings. That run included the optional per-mesh experiment. All RGBA channels matched. Twelve more partner e4 and exd5 frames used just the two recommended changes and generated portrait stamps at a 390 × 844 viewport with a device scale of 2. They matched as well.
- The idle-board script keeps the candidate buffer across the entire sequence and compares it to a separate full-redraw pass. It covers pointer entry and exit, keyboard focus and selection, arrow keys, Escape, blur, an angled flipped view and clearing hints. An earlier desktop run measured 26 frames each for Modern and Ebony. After eight pointer events over 8.55 seconds the opening image returned exactly. During those events all visible meshes' world transforms and morph weights stayed fixed. The idle pose still refreshes after a gesture or camera change.
- Adding six capture-ring frames at the end of the sequence initially changed the next pass's ordering of two actors. The reference then differed by a single level in some channels even on the first frame, before a cursor appeared. Both passes now start with a fresh cast in board order. The first diagnostic output is retained as `hover-phone.log`. This check is sensitive to scene order and transparency.
- All 128 phone-sized frames across the four sets then matched byte for byte, including entering, leaving and clearing a capture ring. Each set also returned to its opening image after the initial pointer series. See `hover-phone-clean.log` and `hover-phone-more.log`. In total 192 frames matched with the two recommended changes, plus 48 with the extra per-mesh experiment.

## Reproduction

Run one command at a time from the project root. The scripts use loopback Vite on ephemeral ports and private browser profiles. They block external page requests. The reference probes pin only Stage and Repaint. Set `CURRENT=1` to run the working tree without Git access or default prototype transforms. The live and paired scripts then use a single current path. The source comparison scripts can still accept explicit `FLAGS`.

```sh
SAMPLES=6 node work/critic-fps/paired.mjs modern court
ROUNDS=2 CASES=both,markers,bot,main,capture PATHS=base,mini+marks node work/critic-fps/speed.mjs modern
SAMPLES=6 FLAGS=mini,marks,part CASES=partner,awaycapture,main,markers,capture,zoom,tilt node work/critic-fps/check.mjs modern
PHONE=2 PHOTOS=1 SAMPLES=5 CASES=partner,awaycapture node work/critic-fps/check.mjs modern
node work/critic-fps/hover.mjs modern court
PHONE=2 node work/critic-fps/hover.mjs modern medieval court festival
CURRENT=1 node work/critic-fps/check.mjs modern
```

The local `window-paired.log` and `window-live.log` hold the timing window results. Other logs include earlier tests under shared load. Browser profiles and Vite caches are under `.cache/`. These checks cover desktop Chromium and emulated viewport sizes. They do not cover physical GPUs, online rooms, real phones, browser compositing outside the WebGL buffer or sound playback.
