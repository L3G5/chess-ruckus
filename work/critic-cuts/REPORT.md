# Board and library animation review

The original complaint still fits some short moves at full-board scale. The twelve paths per role vary substantially. A pawn’s glance or gesture can be hard to distinguish in its brief trip. Keep the wide view for ordinary play and the separate close-up option. The library gives these small beats room to read. The most distracting defects were a missed high five and a disappearing knight. Both now pass the integrated checks.

## Two fixes verified

**The secret handshake.** Play 1.e4 d5 2.exd5 at seed 49 in Modern from Black. At contact the raised hands used to leave 34 CSS pixels of air live and 17 in replay at 1024 × 660. In 24 human cases there was daylight throughout the sampled high-five window. The revised pose turns the shoulders toward the partner, compensates at the neck, and varies the reach by costume. In all 48 tested takes the hands meet at halfway in both views, separate before and after, and keep their original cast. The sampled hand surfaces overlap at most .0241 of one square at contact. Human fingers touch while the center of the palm can remain up to .008 square away.

**Far-rank knight jumps.** From Black, 1.Nf3, seed 47, at 32% of *Last waltz*, the upper canvas edge hid 95% of the Modern head and 70% of the Ebony head. The replay was clear. In a framing trial using the final margin, the top of the Modern model moved from 30.2 px outside to 7.5 px inside. A permanent 6.5% increase in frame height would still lose parts of higher jumps and shrink the pieces on calm turns. The selected adjustment only opens space when the projected arc needs it. The near edge stays put.

| Integrated sample | Cases | Crossed original top | Crossed revised top |
| --- | ---: | ---: | ---: |
| Desktop from Black | 768 | 761 | 0 |
| Desktop with 15°, 45° and 90° rotation | 432 | 244 | 0 |
| Portrait phone including rotations | 192 | 119 | 0 |

This sample deliberately stresses far-rank launches and landings. The median maximum reduction in width in the first row was 3.9% Modern, 4.7% Medieval, 6.4% Ebony and 6.6% Fantasy. The midpoint label bounds stayed at least 16.4 px inside the desktop canvas and 6.6 px inside the phone. The projection and world matrices returned exactly after every landing. Thirty-two checks of the near side, custom lens and manual override passed.

## Reproduction

Run separately from the project root.

```sh
node work/critic-cuts/meet.mjs
node work/critic-cuts/land.mjs
node work/critic-cuts/land.mjs --many
node work/critic-cuts/play.mjs
```

The first test samples the actual hand meshes on six beats in three legal openings, both seats, both hand choices and four sets. The second is a shorter framing check. The third samples 20–30 instants per jump, reconstructs the former upper edge from the applied projection and checks real mesh vertices including the prop. The last uses pointer input, a fixed game clock and seeds, with replays after exd5 and d4. It plays 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bg4 in Modern from Black and Ebony from White. I saw no blocked moves or stale captures in those 24 plies.

Software Chromium, device scale one, 1024 × 660 and 390 × 844. Mesh sweeps suppress WebGL draws. The click-through renders and writes local screenshots under `screens/`. These checks cover geometry and selected game states. Physical devices, perceived motion comfort, sound and all possible manual angles remain outside the test.
