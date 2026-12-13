# Pass the zucchini on a crowded board

13 December 2026. The pawn offers the first zucchini to the queen on d3. Her turn used to carry it through the king on e3. A moment later the pawn brought a second zucchini into the same crowded space. With the new staging, **all 112 live views sampled here cleared the neighbors**. The library still shows both gifts broadside on the second reveal.

## The performance

[Staging](../ru-staging/pawns.ts) keeps the two actors' original gestures and expressions. The pawn squares up earlier, steadies the first offer and cups both hands to scoop up the next gift. During the existing hop the pawn steps 0.092 square to its right and braces lightly, keeping its smile and the pale stripes turned toward the viewer. The queen reaches an extra 0.036 square, catches low with a small counterbalance and pivots before stepping aside. Her turn, the timing of her exit and the second gift's reveal are preserved. [The prop](../ru-props/pawns.ts) follows the same palms with its toss lowered from 0.122 to 0.09 square. No branch depends on e3, the cast or the player's seat.

The three dialogue rows, characters, colors, meshes, camera, settings, sounds and duration remain intact. [Reading notes](NOTES.md) explain the timing and character choices.

Some alternatives saved space at the cost of the performance. Pulling both arms back pushed the first gift into a face. A deeper lean moved the pawn's head into the king. Delaying the pawn's turn pointed the second gift toward the camera and lost about 20% of its projected area in the library during the full reveal. The small step keeps this loss below 1%.

## Shots

Original Fantasy exchange (`screens/before-desktop-dense-pq-festival-42.png`) and revised exchange (`screens/current-desktop-dense-pq-festival-42.png`) show White above Black. The queen pivots close to the center of d3 while the king remains still. The opposite turn (`screens/current-desktop-dense-pq-festival-43.png`) shows why Black can briefly miss the passing gesture. Compare the phone catch (`screens/current-phone-dense-pq-festival-42-b-current-560.png`), phone reveal (`screens/current-phone-dense-pq-festival-42-b-current-675.png`) and library reveal (`screens/current-phone-library-festival-42-current-675.png`). The Fantasy (`screens/current-desktop-library-festival-42.png`) and Modern (`screens/current-desktop-library-modern-42.png`) library sequences show the queen briefly bearing the weight in both hands.

## Measurements

The legal move is 10. exd3 with 29 pieces on the board before the capture, a king on e3 and a knight on c3. The fixture is `dense-pq` from [the sightline tests](../critic-sight/fixtures.js). The position is `r1b1kb2/ppB1p1pr/n4n2/5p1p/2p5/P1NqK2N/1P2PPPP/R2Q1B1R w q - 0 10`.

Each live run uses both seats and all four casts. The 32-view runs use seeds 42, 43, 51 and 53. Normal speed and the library use 42 and 43. Each live start removes `game.main.motion.audience` before sampling and each pose checks the spectator is still off. The direct test uses the product camera. Both runs agreed on shot choice, seed direction, camera angle and duration. The library uses its own front view. Chromium emulates a 1366 × 768 desktop and a 390 × 844 phone at device scale 1.

A flagged view has at least one close pass inside the conservative mesh envelope. Obstruction counts frames where a bystander hides more than a quarter of the prop pixels visible with only the two performers present. The last three columns give relative changes in mean visible area for expression features, both gifts combined and the gifts during the fully grown second reveal respectively. The comparison uses 19 poses per view.

| View | Flagged views, old → new | Obstructed frames, old → new | Expressions | Gifts | Full reveal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 22 → 0 of 32 | 75 → 41 of 608 | +1.56% | −1.97% | +3.47% |
| Phone | 22 → 0 of 32 | 74 → 40 of 608 | +1.58% | −1.99% | +3.41% |
| Desktop, zoom off | 20 → 0 of 32 | 34 → 6 of 608 | +1.24% | +0.40% | +1.60% |
| Desktop, slowdown off | 11 → 0 of 16 | 35 → 19 of 304 | +1.16% | −2.13% | +3.71% |
| Library desktop | 0 → 0 of 8 | 0 → 0 of 152 | −0.17% | −5.76% | −0.79% |
| Library phone | 0 → 0 of 8 | 0 → 0 of 152 | −0.03% | −5.77% | −0.78% |

The [depth masks](../critic-sight/masks.js) project actual triangles and count the visible portions of hands, faces and props with and without bystanders. Visible hand area fell by 2.68% on desktop and 2.36% in its library. The queen now holds the first gift closer. From Black's seat in Fantasy seeds 43 and 53, less than a fifth of the isolated prop silhouette is visible at action time 0.60. At full reveal, from 0.64 through 0.802, every sampled desktop shot cleared that threshold, and frames with more than a quarter obscured by a neighbor fell from 24 to 6 of 160. No live prop was lost to captions or framing in the sampled shots.

## Clearance and grip

Each live run checks geometry at 77 points from action time 0.13 through 0.89. [The envelope](envelope.js) subdivides the gift's triangles to a maximum edge of 0.032 model units and encloses them, including the stem, in up to 17 local spheres. It compares those spheres with visible triangles of every bystander in the same coordinate frame. Positive gaps separate the surfaces. A nonpositive result warrants closer inspection since the spheres add some margin. Distances cap at 0.08 square.

- With zoom on, desktop and phone had at least 0.0211 square of sampled space for the first gift and 0.0309 for the second. With zoom off, the minima were 0.0053 and 0.0241. The two gifts stayed at least 0.0507 square apart. The lowest visible point was 0.0552 above the origin, clear of the board at 0.048.
- A second check counts glove vertices inside a slightly reduced profile of the gift. In live samples, the less engaged hand still had at least 147 vertices inside at the first offer, 41 after the queen caught it and 26 at the second reveal. During the short transfer the most engaged palm always had at least 63. The library also kept both hands engaged in each hold.
- The [additional rig](extra.mjs) used the Fantasy king and knight, 32 more deterministic seeds and four camera angles. No flags appeared among 5,120 fruit samples. The closest padded gap was 0.0047 square at 0.518 near e3. Nine horizontal rays across each nearby head in a separate [spot check](space.js) found a minimum sampled pawn-to-king gap of 0.1194 square in Fantasy.

These results cover the named board, camera choices and sampled instants with spectator motion disabled. Other positions, arbitrary orbits, continuous motion between samples and real handset performance remain outside this test.

## Reproduce from the project root

The browser scripts run serially on 127.0.0.1 port 5555. The harness uses [saved original snippets](drafts/) to reconstruct the baseline in memory. The current run reads the two product files directly. The commands below passed, including 24 tests across the five named suites.

```sh
npm run typecheck
node --import tsx --test --experimental-test-isolation=none work/ru-zucchini/zucchini.test.ts work/ru-staging/staging.test.ts work/ru-props/props.test.ts work/russian-comedy/cinema.test.ts work/choreography/choreography.test.ts
node --import tsx work/ru-zucchini/extra.mjs
bash work/ru-zucchini/check.sh
node work/ru-zucchini/summary.mjs
bash work/ru-zucchini/proof.sh
PLAN=current node work/ru-zucchini/space.mjs
```

The raw measurements, comparisons and test results are local `.log` files beside these scripts. The [screens directory](screens/) retains the baseline, trials and final shots.
