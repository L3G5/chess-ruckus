# Capture captions under pressure

The two visibility issues I could reproduce during ordinary play were fixed during this review. **I found no remaining blocker.** The main opportunity is to keep the performers visible as the camera starts and ends a shot near the far edge of the board.

## What changed during review

1. **A caption covered the new player's army.** At 320×568, Court, Russian, local game, d2×e3, seed 44, first script, the reply remained in a fixed strip for 635 ms after the move. It covered 11 black head centers. Returning to ordinary speech placement at landing reduced this to two unrelated pieces and left the back ranks clear. On 568×320 Bughouse, the count dropped from 14 to two. Portrait before (`screens/320-standard-100.jpg`) and after (`screens/after-320-standard-100.jpg`) · Landscape before (`screens/568-bughouse-100.jpg`) and after (`screens/after-568-bughouse-100.jpg`) · First run (`check.json`) and retest (`after-check.json`).
2. **A wide shot lost the moving actor.** Try Rxa2 from a8, Court, Russian, seed 50, first script. Turn off automatic zoom or click the zoom button 29% into the shot. The balloon covered the rook's face through both lines. The original placement checked only its start and end squares. The new motion samples in `Show.speakingPath()` clear the performer. Portrait before (`screens/320-rp-wide-63.jpg`) and after (`screens/path-320-rp-wide-63.jpg`) · Manual interruption before (`screens/320-rp-cancel-63.jpg`) and after (`screens/path-320-rp-cancel-63.jpg`) · Desktop before (`screens/1280-rp-wide-63.jpg`) and after (`screens/path-1280-rp-wide-63.jpg`).

| Wide shot, 90 takes per row | Takes with a speaker hidden between 24% and 79%, before | After |
|---|---:|---:|
| 320×568 Court RU | 5 | 0 |
| 568×320 Festival RU | 4 | 0 |
| 390×844 Court EN Bughouse | 6 | 0 |
| 1280×800 Court RU | 8 | 0 |

The table uses the lead and victim arrays in initial sweep (`sweep.json`) and path retest (`path-sweep.json`), plans 2, 11, 12 and 7. Earlier raw runs assumed the reply started at exactly half the duration. The game's cue rounds to whole milliseconds. Final sweep (`final-sweep.json`) uses the actual rounded cue and limits the camera inset measurement to active close-ups.

## What remains visible

* **Far edge.** On a 320×568 Court board with automatic zoom, the strip hides at least one performer in 20 of 90 selected takes at 10%, zero at 17.5%, 22 at 94% and zero immediately after landing. Example Rxg8 from h8, seed 43, second script. 10% (`screens/far-rank-10.jpg`) · 17.5% (`screens/far-rank-18.jpg`) · 42% (`screens/far-rank-42.jpg`) · 94% (`screens/far-rank-94.jpg`) · Handoff (`screens/far-rank-100.jpg`). A possible refinement is to lift the strip into spare space above the board on tall phones or ease the camera inset earlier on entry. Keep the caption stable through contact. This sample deliberately includes far-edge positions.
* **Extreme orbit.** One of 720 takes at altered camera angles placed a head center beneath a caption between 24% and 79%. At 320×568 Court EN, from Black's side, elevation 86°, zoom 0.66, automatic zoom off, Rxg1 from e1, seed 42, third script, the departing queen's head center was 2 px inside the lower border at 64%. Frame (`screens/black-rook-64.jpg`) · Measurements (`extreme.json`). A small margin on the moving actor obstacles is worth considering only if this is noticeable on a device.
* Minor rectangle contacts occurred with the empty bottom of the masthead on desktop and up to 4 px of the rounded zoom controls on 568×320 Festival. I saw no lost line or blocked control. The ordinary speech balloon can still cover other pieces on a crowded board until the player selects a piece or the line times out.

## Checks

* Story sweep (`final-sweep.json`) sampled 30 pairs × three scripts × 21 camera and viewport configurations. Across 1,170 standard-view takes and 720 altered-view takes, every sampled speaker matched the expected line and every caption fit inside the screen. The 1,170 standard views had zero speaker head centers under the caption at the nine samples between 24% and 79%.
* Regular, encore and flirt scripts (`ordinary.json`) exercised 207 two-line exchanges at seven configurations, including 280 px Russian Modern and portrait and landscape Bughouse. All 1,449 passed the speaker, caption bounds, control overlap and head-center checks at ten sampled times from 24% to 79%.
* Controls (`controls.json`) exercised 21 setting combinations, including sound, CPU, fast, reduced, regular capture speed, no dialogue, no antics, board B and the local and online rules for Bughouse. Also checked cooldown, check, undo and redo in each half, hiding and restoring the archive, changing language between lines, real clock tabletop rotation and a pending board switch with delivery. Timed takes scheduled one move sound of matching duration and no extra talk cues. Online checks used the local session rules without a network peer. Audio checks observed scheduling only.
* Replay (`replay.json`) paused a live move, sought just before and after contact, switched language, reset the camera, resumed and changed a script. The first line appeared alone at 49.9%. The reply joined it at 50.1%. Both lines fit in normal and enlarged views across five sizes. First line (`screens/replay-first.jpg`) · Reply (`screens/replay-second.jpg`) · Landscape (`screens/replay-568-normal.jpg`). On a short landscape phone the bottom controls may require a small scroll.

## Reproduce

Run from the project root with Node 22 and Playwright Chromium. The harness reads the generated position bank from `work/critic-cinema/positions.json`, produced by `work/critic-cinema/positions.ts`. The data files include the sample indices or full positions. A fresh cohort prefix keeps earlier evidence intact.

```sh
for scenario in check cancel sweep ordinary controls replay extreme
do
  COHORT=repeat node "work/critic-bands/$scenario.mjs"
done
```

[Harness](launch.mjs) starts Vite on loopback and loads the actual development page. It selects legal positions and deterministic director draws. The two sweeps run the real move, camera, stage posing and DOM layout with the final WebGL raster pass skipped. Screenshots and control runs use full rendering. The head-center test projects each model's head origin into CSS pixels. Hats, expressions, props and overlap between pieces still require visual judgment. The photos show Chromium on emulated screens. No external game room or physical phone was used.


Images, raw match logs and render measurements stay in the local review folder. The scripts above can produce fresh copies.

## Retest after the corner study

The camera now leaves room on the side away from the two actors, giving the landing square more weight. The space opens early so that the first voice is visible through the approach. A long diagonal can put actors at both ends. For those moves the caption waits until their projected heads have cleared its rectangle, for up to nine percent of the move. The contact and reply times are fixed. Wide shots use denser samples on the approach.

The 21 plans run 90 legal takes each, measuring actor centers and the fully laid out caption even during its opening fade. The retest samples at 1%, 3%, 5%, 7%, 8%, 10%, 12.5%, 15%, 17.5%, 24%, 32%, 42%, 50%, 50.1%, 57%, 64%, 71%, 79%, 87.5%, 94%, 99% and after landing. The default set returned zero center overlaps in 1,890 takes. Every caption had entered by 10% of the action. Set `OPTIONAL=1` for a separate run of the opt-in lines. To see the very long moves, run `SHOTS=yes node work/critic-bands/corners.mjs`. The harness doesn't check every hand, hat, nearby actor or pixel between samples.

The optional scripts uncovered one further case. At 175% zoom a bishop crossing the full diagonal passed behind the Russian «Зачем, блин, сверлить в два ночи?» at 24%. The scoring function was counting many nearly identical samples near the landing as independent obstacles. The worst obstruction now counts once for the whole trajectory. The `diagonal.mjs` repro now puts the caption below both performers. All 720 wide tests per language setting passed on rerun.
