# Camera and role identification

13 December 2026, local study. The game files were unchanged by this study.

**Use a straight-on, 1× playing view at 64° for Medieval and Modern, and 58° for Ebony and Fantasy.** Keep White at 0° and Black at 180°. These are elevations above the board, with 90° directly overhead. This choice preserves perspective and leaves the existing manual orbit, zoom, acting lens and fixed 62° partner thumbnail alone.

The measured baseline is 54°. Use the same style-specific reset for new games, local handoffs, undo, switching Bughouse boards, reset and the end of a flip in [Session](../../src/game/session.ts). If changing sets without a reset, preserve a manually adjusted camera. No viewport switch is needed. The human badge visibility problem persists on desktop and the shorter viewports still gain usable space between ranks.

## Human badges

Every Chess960 opening was tested from both seats. Each row covers 1,920 board views and 61,440 actor placements per set. A blocked center means another surface occurs between the lens and the center of the role badge. The wider check includes eight additional rays at two thirds of its radius.

| Elevation | Medieval centers blocked | Modern centers blocked | Medieval badges with any obstruction | Modern badges with any obstruction |
|---|---:|---:|---:|---:|
| 54° | 7,920 | 2,916 | 30,360 | 21,360 |
| 60° | 576 | 408 | 7,860 | 2,112 |
| 62° | 408 | 0 | 2,184 | 1,596 |
| 63° | 0 | 0 | 1,488 | 1,320 |
| **64°** | **0** | **0** | **1,152** | **408** |
| 66° | 0 | 0 | 0 | 0 |

At 64°, each affected badge in those opening positions loses just one outer sample. At 66° even the outer samples clear, but the projected height of an upright one-square segment on a 390 × 844 Classic board falls to 12.5–20.3 pixels, down from 14.0–21.5 at 64° and 20.8–25.0 at 54°. In the 64° view the hats, shoulders, brass bases and side of the table still read as three-dimensional. Less of the face shows under a brim. Keep the separate close-up lens for acting.

### During play

The broader study used 26 positions, both seats, 1,654 actor placements per set at each angle. This includes Classic, 12 Chess960 starts, seven legal game snapshots and six Bughouse snapshots including a 36-piece board. Values give blocked centers followed by badges with at least one obstructed sample.

| Elevation and yaw relative to seat | Medieval | Modern | Smallest centered square diameter on 390 × 844 Classic |
|---|---:|---:|---:|
| 54° straight | 200 / 762 | 72 / 540 | 25.5 px |
| 60° straight | 31 / 210 | 13 / 74 | 29.0 px |
| 62° straight | 33 / 62 | 2 / 52 | 30.3 px |
| **64° straight** | **19 / 48** | **0 / 18** | **31.3 px** |
| 66° straight | 9 / 19 | 0 / 3 | 32.0 px |
| 60° left 12° | 1 / 24 | 0 / 14 | 24.9 px |
| 60° right 12° | 3 / 34 | 0 / 20 | 24.9 px |
| 58° either side 26° | 0 / 0 | 0 / 0 | 22.2 px |

A 12° left orbit (`screens/medieval_960-607_w_390_60_-12.png`) is helpful for clearing a line of plumes. At 26° right (`screens/medieval_960-607_w_390_58_26.png`) the extreme files, coordinates and badges get small. Leave those angles for inspection. A straight 64° camera offers more room to tap.

The remaining Medieval obstructions matter. In the Spanish opening after 5...Be7 the bishop hides the **e8 king's badge** from White. In the crowded Bughouse fixture, a bishop hides the d4 knight's badge from White. No other figure blocked a modeled human eye center at the tested straight elevations. Self-shadow, brim coverage, contrast and actual player recognition are separate concerns. At four idle times across four representative positions, Medieval blocked centers fell from 153 to 29 of 1,056 at 64°, Modern from 68 to zero.

Medieval #607 at 54° (`screens/medieval_960-607_w_390_54_0.png`) shows four white pawn badges crossing the front rank and a dark rook badge behind a pawn. At 64° (`screens/medieval_960-607_w_390_64_0.png`) the files separate cleanly. The same distinction is visible from Black's side on desktop at 54° (`screens/medieval_classic_b_1366_54_0.png`) and 64° (`screens/medieval_classic_b_1366_64_0.png`). Check the small crown above the E file. The Modern #0 reverse view (`screens/modern_960-0_b_390_64_0.png`) leaves both sets of badges distinct, although the dark ear cups remain hard to separate from the suits.

## Screen size and input

All dimensions are CSS pixels at 1× zoom. The square measure is twice the shortest distance from its projected center to an edge, minimized over all 64 squares. The game also picks the 3D piece above a square. Badge measurements are horizontal diameters. Bughouse measurements cover the playable board.

| Viewport | Format | Minimum square 54° → 64° | Badge range 54° → 64° |
|---|---|---:|---:|
| 320 × 568 | Classic | 21.0 → 24.9 | 7.0–10.1 → 7.1–9.8 |
| 390 × 844 | Classic | 25.5 → 31.3 | 8.5–12.3 → 9.0–12.3 |
| 844 × 390 | Classic | 26.3 → 29.6 | 8.8–12.7 → 8.5–11.6 |
| 1366 × 768 | Classic | 53.9 → 60.6 | 17.9–26.0 → 17.4–23.8 |
| 320 × 568 | Bughouse | 18.6 → 20.9 | 6.2–9.0 → 6.0–8.2 |
| 390 × 844 | Bughouse | 25.5 → 29.2 | 8.5–12.3 → 8.4–11.5 |
| 844 × 390 | Bughouse | 20.5 → 23.1 | 6.8–9.9 → 6.6–9.1 |
| 1366 × 768 | Bughouse | 45.7 → 51.4 | 15.2–22.0 → 14.7–20.2 |

The smallest Bughouse layout (`screens/modern_drops_w_320_64_0.png`) still asks a player to distinguish some 6 px discs. In landscape at 54° (`screens/medieval_drops_b_844_54_0.png`) the board spans more width than at 64° (`screens/medieval_drops_b_844_64_0.png`). The near file pitch shrinks from 33.7 to 31.0 px. Preserve the badge diameter and contrast at board scale. No board edge or actor clipped in the exact vertex checks. Across the four viewport sizes in Classic and packed Bughouse the nearest human figure retained at least 5.0 px at 64°, the table 3.5 px. The 58° Ebony and Fantasy vertices retained more than 4.2 px for figures and 2.7 px for tables.

For each viewport and seat I tested initial piece selection and legal destinations in six fixtures through [BoardInput.resolve](../../src/ui/input.ts). Each angle used 194 active-side actor placements, 302 move destinations and 58 drop destinations. Every centered test resolved correctly at 54° and 64°. Eight perturbed taps on a 6 px radius around each chest and destination also passed. The same ring around badges missed 17.85% at 54° and 9.47% at 64° on 390 × 844, with 17.91% and 10.50% respectively in 844 × 390. These are deterministic stress tests. They cannot predict a person's error rate. A badge is a poor sole tap target. Keep the generous whole-actor pick region.

### Ebony and Fantasy

These roles rely on the shape of the head. No other actor covered a head pivot in the 26 positions at 54° or 58°. At 58°, Classic head silhouettes including finials span 13.7–30.6 px across in Ebony (`screens/court_classic_b_390_58_0.png`) and 17.6–30.8 px in Fantasy on 390 × 844. The Fantasy Spanish position (`screens/festival_spanish_w_390_58_0.png`) still shows the large eyes and body colors, with a little more daylight between rows than at 54° (`screens/festival_spanish_w_390_54_0.png`).

The reason to lift these sets slightly is picking. On 390 × 844, the 6 px ring around all 826 active-side head pivots missed 3.10% at 54° and 0.12% at 58° for Ebony, 1.68% and 0.02% for Fantasy. Two **centered** Ebony taps also failed at 54°. In a local game with Black at the bottom and White to move, touching the white bishop's head at c2 selected c1 after 10...c5 in the Spanish line. The queen's head at f3 selected f2 after 7...c6 in the Scandinavian line. Occupied squares under the projected head receive priority near the square center. [Playwright touchscreen events](screens/touch.json) verified both errors and both correct selections at 58°. The carved profiles remain distinct in the 54° (`screens/court_classic_b_390_54_0.png`) and 58° (`screens/court_classic_b_390_58_0.png`) views.

## Reproduction and limits

Run from the repository root. The first pair is the fast geometry and input pass. The second pair adds the full angle survey, idle motion and screenshots. Running the harness without arguments does both.

```sh
node work/camera-survey/survey.mjs layout projection detail extra exhaustive touch
node work/camera-survey/summarize.mjs
node work/camera-survey/survey.mjs matrix idle screens
node work/camera-survey/summarize.mjs
```

- [Harness](survey.mjs) starts a local Vite server, uses Chromium touch emulation at device scale one and records canvas dimensions after layout. Caches, logs, browser files, [fixtures](screens/fixtures.json), geometry data and screenshots live under this folder. There is no production build.
- [Measurements](methods.js) use the game's position, cast, stage, camera, mesh transforms and input resolver. Position snapshots come from legal moves and partner transfers, preserving actor IDs. The 12 directly tested starting numbers are 0, 959, 607, 23, 411, 782, 369, 72, 914, 404, 41 and 672. Together they place each individual cast member on every file that member can occupy in Chess960.
- Mesh tests cull off-ray bounding boxes, then use Three.js triangle intersections on visible actor meshes between camera and sample. The nine badge rays include self-obstruction. Head, eye, chest and base checks exclude the sampled actor. The main sweep uses 19 angle pairs, including left and right turns. The projection in each layout differs by uniform scale and translation, so the occlusion rays need only one viewport. The exact vertex measurements in detail and extra supersede conservative box margins in projection.
- At rest a cast member's geometry depends on classic seat, square and camera. The exhaustive check freezes each attainable placement, precomputes possible blockers for each ray, then intersects them with the 32 actors present in each of the 960 openings. The [summary](summarize.mjs) checks agreement on centers, any-blocked counts and total rays against 120 directly posed views per human set. All 240 agreed. Transient acting, custom photos, promotions and physical phone performance were outside this survey.
