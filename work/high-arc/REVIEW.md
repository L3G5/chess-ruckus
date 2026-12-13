# Library camera for solo jumps

The two small replays were the pawn transferred to board B and dropped on e5, and the opening Nf3 with the paper horn. In a survey of the move and special shelves, the fifteen knight moves and five drops clustered among the smallest solo posters. Castling also has small individual figures, but the rook stays grounded and has to remain in view. I kept that two-person composition. The live board, captures and dialogue use their existing cameras.

The camera uses the 31 poses already sampled by the library. It follows 64% of the measured vertical excursion with one eased rise and fall, leaving the rest of the jump visible on screen. A drop opens high, using its first visible pose. Measuring the actor and props relative to that path gives one field of view for the entire take. A manual orbit refits the saved boxes at the new angle without replaying the poses. The paper horn unrolls by moving its vertices, so the rehearsal refreshes dynamic geometry bounds before measuring.

## Results

Heights are projected actor mesh bounds in CSS pixels. The test photo is a smiley drawn in memory and loaded through the regular photo slot. Its measurement covers the print alone.

| Preview | Before | After |
| --- | ---: | ---: |
| Pawn on e5, 390 × 844 | 61.4 | 108.9 |
| Polite hiccup, 320 × 568 | 50.5 | 74.2 |
| Polite hiccup photo, 390 × 844 | 20.4 | 29.7 |
| Parade salute, 390 × 844 | 67.7 | 101.2 |
| Wrong lead, orbited, 390 × 844 | 82.3 | 108.0 |
| Cartwheeling knight photo, 390 × 844 | 26.2 | 40.9 |
| Chasing the cork, 844 × 390 | 49.1 | 69.4 |
| Chess960 swap, king, 390 × 844 | 81.7 | 81.7 |

The enlarged portrait view of Polite hiccup deliberately pulls back to include the extended horn. In that screenshot the figure is 151 px high, down from 217 px with the horn cut off. The controls clear the top of the canvas by 3 px in all nine stills.

The Chromium run covered 320 takes across four sets, four seeds, fifteen knight moves and five drops. Half used synthetic photos. The ordinary 340 × 203 canvas showed median increases of 47% for knight moves and 63% for drops, calculated per take. The other 88 moves and specials had unchanged poster heights in the survey.

The audit sampled 91 times per take, six yaw and tilt combinations, and two aspect ratios (340/203 and 360/644). At default zoom, conservative mesh bounds exceeded the viewport in 191 of 3,840 baseline combinations and zero after the change. The largest absolute normalized coordinate was 0.914 rounded up, with the edge at 1. The check covers visible actors and props. Deliberate user zoom, the board itself and cast shadows are outside this test. Sampling cannot prove containment at every possible instant or angle.

The field of view stayed constant during playback for each fixed view. The camera retraced the same matrices on seek. Both real replays held their reduced-motion posters, kept the same pose through enlargement and phone rotation, restored the previous view on reset and held the paused frame.

## Repeat locally

Run from the repository root with Chromium available to Playwright.

```sh
node --import tsx --test work/high-arc/lens.test.ts
node work/high-arc/check.mjs all --before
node work/high-arc/check.mjs all
node work/high-arc/compare.mjs
```

The baseline Vite transform reverses only the three Theatre wiring edits in memory. The normal run loads production files directly. Vite binds to loopback with file watching disabled. Browser requests to other hosts are blocked. The runner also accepts `smoke`, `scan`, `stills`, `controls` or `audit` in place of `all`. Raw measurements and matched `before-*.png` and `after-*.png` stills stay in the ignored `screens/` directory.
