# Mirror rehearsal

The Queen wants a flattering reflection. The woman in the mirror is quite happy to give her an exact one, right down to the count’s moustache.

Two palms rise, two crowns tilt and both sets of eyelids close together. They offer the other cheek. On the third count the Queen closes her eyes and the reflection keeps hers open. A pair of great waxed curls unrolls under her nose. She inhales, sneezes the moustache over the mirror and doubles up laughing. The Queen feels the impact with her whole body. A moment later she’s posing for the house, very pleased with her acquisition.

[The act](index.ts) keeps the Gallery title and `qxq-encore` link. The four original exchanges stay in order, including the optional strong-language row. The shared extra and the cast reading remain in place for each language. The count’s kiss is still in the Festival and Court line. The sneeze uses the ordinary surprised mouth. Both characters stay in the clean performance, including when optional material is enabled.

| Action time | What to look for |
| --- | --- |
| .168 | Gilt dressing mirror stands up |
| .216 and .329 | Matching palms, blink and opposite tilts |
| .404 | The Queen blinks alone |
| .457 | Reflection displays the moustache |
| .517 | Sneeze launches it |
| .571 | Both queens track the curls above the ruby |
| .625 | Whiskers stick, the Queen blinks on impact |
| .704 | Frame folds, Queen jumps |
| .778 | Reflection gone |
| .864 and .911 | Landing and proud tilt |

The slowed poster sits at .418 on the viewing clock, about .466 in the action. The two matching notes in [the score](../ru-pair-foley/second.ts) play from opposite seats. Only one plays on the missed blink.

## Staging

- [Two meshes](props.ts) draw all the props. The mirror has an open oval, inset blue trim, a brass foot and a ruby crest. A pale edge keeps the black curls legible against dark costumes and the space above the board.
- The moustache follows a lip anchor at the carved mask, puppet face, human head or curved portrait. The two poses supply the current anchors before the flight is calculated. The moustache belongs to the winner throughout, so the gag survives her partner’s exit without copying an actor or storing a previous frame. The tips spread and rebound on contact.
- The approach shares the extra space between the two bases on a short move. On long moves the Queen takes the intervening squares in one glide. The reflection stays full sized to .676. [The live camera](framing.ts) lifts for the arc and holds through the landing. The frame turns further toward a steep view to keep its opening visible.
- [Five openings](reply.ts) use legal moves from the standard position. Both players promote in the double exchange. White’s promoted Queen takes the original black Queen, the black King recaptures, and White’s original Queen takes the promoted black Queen on f3. The live test replays the entire history. The final seed is 41 and preceding moves use 42.

## What changed in rehearsal

The first curls disappeared against a dark crown. A cream edge around the hair keeps both tips visible even where the arc leaves the board. The reflection now draws her chin back before the sneeze so the curl on the far cheek clears the mirror. On the Festival set the far mitten initially grazed the oval, then dipped out of sight when the queens changed poses. Both performers turn their mittens and raise their palms together.

[The Gallery review](review.mjs) produced 16 sheets of 12 stills, with 9.53% minimum margin across the 192 frames. The four [scored films](scored.mjs) run at 30 fps with the game's stereo cues. Playback times are sampled from the same Gallery clock as Replay.

| File in `clips/` | Playback | Size | Frames | Minimum margin |
| --- | --- | --- | ---: | ---: |
| `scored-court.mp4` | Slow | 640 × 514 | 74 | 7.54% |
| `scored-modern.mp4` | Slow | 640 × 514 | 74 | 7.82% |
| `scored-medieval.mp4` | Slow | 640 × 514 | 74 | 8.10% |
| `scored-festival.mp4` | Ordinary | 632 × 326 | 31 | 7.95% |

[The live review](live.mjs) exercises both seats, Russian and English captions, the wide board and auto zoom, with original faces and stand-in portraits. The instrument samples [mesh depth](../critic-sight/masks.js) at 100 pixels per square on emulated Chromium screens. It also checks the final square, the captured Queen's removal and the empty prop layer after replay. Margins below use CSS pixels.

| Move | Pieces | Screen | Samples | Minimum margin |
| --- | ---: | --- | ---: | ---: |
| Qxg5 | 32 | 390 × 844 | 1,312 | 23.3 |
| Qxh5 | 32 | 390 × 844 | 1,312 | 22.3 |
| Qxg6 along the diagonal | 32 | 390 × 844 | 1,312 | 47.3 |
| Qxd8+ along the file | 30 | 390 × 844 | 1,312 | 6.2 |
| Qxf3 after both promotions | 26 | 1280 × 840 | 1,312 | 74.5 |
| Qxg5 with extra Festival samples | 32 | 390 × 844 | 1,864 | 25.9 |

With both portraits on Black’s wide phone view, the Qxd8+ caption touched a crown in 49 samples. The additional [caption marks](framing.ts) now protect the late approach and the top of the moustache’s arc. All 8,424 final samples kept the performers and props clear of the caption and screen edge. The mirror or whiskers remained visible in all 6,136 samples of the four key intervals, from .168 to .404, .457 to .496, .557 to .588 and .659 to .911. The Modern game also ran each of the five clean exchanges in English and Russian.

## Contacts and replay

[The geometry sweep](measure.ts) places ten spectators around the short approach and twenty-two around a seven-square lane. It samples visible mesh vertices in bins of 1/60 of a square, flags more than two common bins and resamples contacts as the reflection shrinks. The checks include the board surface and portrait intrusion deeper than .002 of a square. They omit internal joints and the deliberate mouth contact at departure and arrival. Sampling can miss a brief or shallow contact.

[Seven scene tests](looking-glass.test.ts) cover move history and undo, all four casts' readings, the synchronized poses and the missed blink, handoff continuity and clearance above the ruby, both draw orders, seeks, single portraits, reduced motion, the landing and stereo marks at both speeds.

The one-square sweep covered 40,320 poses. The long approach added 12,864. Neither flagged a collision, a portrait intrusion or floor penetration. All seven scene tests and 22 related checks passed, along with strict TypeScript.

## Repeat the review

From the project root, use the project’s browser dependencies, Node, FFmpeg and ffprobe. The [rehearsal plugin](insert.mjs) uses the game's own hooks once registered. The [evidence run](evidence.sh) saves the 16 sheets and 180 live stills in `screens/`, four films and their four mixes in `clips/`, and local logs and measurements in `.cache/`. Set `LIVE_ONLY=1` to repeat the board checks separately.

```sh
d=work/ru-looking-glass
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
bash "$d/evidence.sh"
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
STEPS=7 DENSE=1 MARKS="$(seq .02 .003 .218)" node --import tsx "$d/measure.ts"
STEPS=7 node "$d/report.mjs"
node --import tsx --test --test-concurrency=1 "$d/looking-glass.test.ts" \
  work/props/props.test.ts work/encore-writing/encore.test.ts \
  work/encore-writing/readings.test.ts work/ru-entracte-royals/royals.test.ts \
  work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext \
  --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler \
  --types node,vite/client "$d"/*.ts
```
