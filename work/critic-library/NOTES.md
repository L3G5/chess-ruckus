# Move library playtest

This review used the development game in headless Chromium through Vite. Scripts run from the project root with Node. The browser helper uses the installed Playwright browser or `CHROME_PATH`. All captured frames and measurements go into the ignored `work/critic-library/screens/` directory.

## What changed during the review

- Opening the preview 16 times evicted the main board's WebGL context. Chromium displayed a white rectangle in place of the board. After the preview started releasing its discarded context explicitly, 30 open, load and close cycles passed.
- Orbiting the preview used to change the performers' facing. A check of 36 set and performance combinations now finds that the camera moves while actor and prop world transforms remain fixed.
- Disabling strong language could leave a recorded line visible in Banter. The updated record and replay hid the line with ordinary chatter on and with chatter off. Disabling physical comedy now opens a pawn movement. Turning off cheeky content removed the recorded rude and flirt exchanges and hid the restricted reaction.
- Six recorded turns covered a slap, mockery, the opt-in gesture, the opt-in knight and queen pairing, check and mate. Replay preserved the accepted lines and seed. The five reaction buttons returned to the original move. Undo and redo restored the recorded lines. Next exchange cycled the gallery dialogue without moving the playhead or changing the animation seed.
- A one-pixel test photo went through the picker, crop, game, replay and removal. The browser made no remote requests or uploads during this test. The PGN, local storage and session storage held no photo. After removal the replay dropped the photo and the hidden speech bubble no longer contained an image.
- At a custom view, camera matrices returned to the starting values both after a capture and after undo during the close-up. The two capture switches worked independently in Full motion. Fast and Reduced skipped both effects. The settings and comedy panels shared their draft, and cancelling setup kept the previous settings.

## Visual observations

The initial fixed-seed knight comparison showed the same launch and landing progression across all twelve variants. The flips, props and roll were legible. Smaller hand motions were much harder to separate at board scale. The movement pass changed those trajectories during review. A fresh comparison after the last animation edits is useful.

In crowded positions a queen taking a pawn directly up a file could hide the pawn's face and hands. Comparing the same contact at maximum yaw changes of 0.55, 0.87, 1.09 and 1.34 radians showed both central views preserved the exchange better. The game adopted 0.96 radians.

Desktop and 412 × 867 phone layouts showed the full gallery. At 375 × 667 and 320 × 568 the latest sample needed 59 and 106 pixels of vertical dialog scrolling to reach the entire list. At 568 × 320 the transport initially extended 21 pixels below the visible body. Scrolling outside the preview and nested clip list exposed the controls.

## Reproducing the checks

Run `node work/critic-library/clips.mjs 0 12 43 44 248 68772` after changing the animation or preview framing. It evaluates 129 entries, four sets, two preview sizes and 31 instants per seed. This is a geometry check. It skips rasterization, projects visible meshes and checks their vertices where bounds touch a frame edge. A threshold of 0.01 in normalized coordinates corresponds to half a percent of the frame. Each `<seed>-<style>-clipping.json` file contains the largest overflow per clip, preview size and actor or prop. An empty object means the sampled vertices stayed within tolerance. This check cannot detect occlusion between actors or guarantee coverage of every seed and instant.

The first framing fix eliminated the seed 43 overruns in the original choreography. The six-seed run after the new motion pass found top-edge overruns on `p9`, `b3`, `b7`, `k5`, `k10`, `q0`, and `q4`, plus slight right-edge prop clipping on `r1`. The largest was 6.8% of the frame on `p9` around 37% of playback. These were reported for a final framing adjustment. That adjustment remains outside this review.

| Script under `work/critic-library/` | Purpose |
| --- | --- |
| `repeats.mjs` | Reopen the gallery 30 times while watching for main canvas context loss. |
| `orbit.mjs` | Compare object transforms before and after changing the preview camera. |
| `gates.mjs` | Check independent content switches and the photo lifecycle. |
| `replay.mjs` | Exercise reaction playback, exact exchanges, undo, redo and dialogue cycling. |
| `switches.mjs` | Verify all twelve capture, interruption and motion cases and settings drafts. |
| `ui.mjs` | Capture eleven viewport sizes with scroll and overflow measurements. |
| `sheets.mjs` | Compare action frames of the gallery moves and selected capture pairs. |
| `game.mjs` | Stage captures with bystanders on desktop and phone layouts. |
| `angles.mjs` | Compare four candidate camera yaw limits in the browser. |

The scene fixtures isolate particular moves using constructed positions. They do not assess opponent strength, real phone frame rates, or behavior in other browsers.
