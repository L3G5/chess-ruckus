# Проверка красной дорожки · Red carpet inspection

В Доме культуры репетируют торжественную встречу. Королева объясняет распорядителю, как всё будет.

— Я делаю один шаг, зал встаёт, я кланяюсь.

— А дорожка?

— Дорожка лежит.

На премьере королева сделала шаг и взлетела под потолок. Зал встал. Дорожка поклонилась.

— Почему кланяется она?!

— Вы, Ваше Величество, на гастролях. А она у нас в штате.

At the Palace of Culture, the queen rehearses her grand entrance with the usher.

“I take one step. The audience rises. I bow.”

“What about the carpet?”

“The carpet just lies there.”

Opening night. One step and Her Majesty goes sailing up to the rafters. The audience rises. The carpet bows.

“Why does *she* get to take the bow?”

“You’re a visiting artist, Your Majesty. She’s on staff.”

## Performance

The anecdote gives the cast a reason to behave this way. The board keeps the [numbered exchanges](../encore-writing/index.ts), the [Russian and English readings](../ru-entracte-towers/towers.ts), the title and the clip ID `rxq-encore`. The act itself is wordless.

The queen regards the carpet as furniture. She points to the floor, takes her one magnificent step and keeps waving as her feet go over her head. The usher’s eyes follow her up. Then he spots the star of the show and drops his gaze. Both claps are for the carpet. It closes its eyes and dips the gold fringe toward him. The rook catches the roll and tries out the queen’s wave.

## Timing

[Motion](index.ts) uses action time. The second column uses the [slow playback clock](../choreography/timing.ts).

| Action | Slow | Beat |
| --- | --- | --- |
| .164 | .105 | The rook holds the roll across both hands. |
| .227 | .149 | The roll meets the tile. |
| .346 | .249 | The last turn opens flat under the queen. |
| .359 | .262 | A heel taps the rug. |
| .435 | .360 | The rug flips the queen into the air. |
| .517 | .543 | The eyes open on the far end. |
| .530 | .573 | The [Gallery poster](../../src/library/pace.ts) catches the queen sideways over the grin. |
| .565 | .640 | First clap. |
| .632 | .728 | Second clap. |
| .643 | .740 | The carpet bows with eyes shut. |
| .729 | .817 | The roll is back between the gloves. |
| .795 | .867 | The rook lands on the queen’s square. |
| .883 | .926 | A new royal wave. |

## Legal games

[Both games](reply.ts) start from the standard position. Neither side loses a piece until White takes the first queen in “Maximum occupancy”. Black takes the other on the very next move. Undo and redo restore this performance with the same actors and lines.

| Seed | Six moves |
| --- | --- |
| 41 | 1. d4 a5 2. Qd3 h5 3. h4 d5 4. Qa6 Qd6 5. Qa7 Qh2 6. Rxh2 Rxa7 |
| 42 | 1. a4 h5 2. Ra3 Rh6 3. c4 e5 4. Qb3 Qf6 5. Qb6 Qf3 6. Rxf3 Rxb6 |

## How the act fits on a tile

- [The rug](props.ts) uses one strip with 104 bends. Each row carries its wine backing, two gold borders and red diamonds into the roll. The turns get tighter toward the centre. The fringe and the grin ride on the last rows. The grin can blink during the bow. Only the Modern queen has an extra mesh, a shop tag on the upturned base. Its barcode carries no text.
- Both gloves guide the rug down. The tile holds it still while the queen lands. The ramp under her base and her upward movement use the same height until she leaves the cloth. Her feet move toward the usher as she tips over. The queen stays full size through .597 and leaves by .762. The seed changes the spring in the jumps and the tilt in the two waves.
- The first close shot on Rxa7 hid the embroidery edge-on from White. The hem now turns toward the audience. From Black’s seat, the Festival queen’s mitten covered half the eyes at .530. Extra height at the top of the flight raised the visible area of the eyes from 174 to 399 square CSS pixels. The [close shot](framing.ts) stays on the bow. On the wide board the [camera](../../src/art/show.ts) uses [existing jump clearance](../ru-flying-lesson/framing.ts) where the back rank would cut off the crown.
- The ushers in the two human casts start with folded arms. The wrists come forward before the hands drop, and the palms turn inward before each clap. Shorter fingers and Festival mittens take different paths. The portrait on a carved rook stays clear as its far hand passes the brim.

## Review

The [Gallery rehearsal](review.mjs) captured 16 sheets of 12 frames with both phone and desktop layouts. These include reversed views with stand-in portraits. The smallest margin was 6.84% in the sheets and 6.54% across both 30 fps films. The [score check](scored.mjs) verified the roll landing, heel click, launch, both claps and the catch on the animation clock. It then added the [game’s stereo effects](../ru-pair-foley/second.ts) to each film.

- `clips/scored-modern.mp4` shows the hanging tag and the two claps in slow playback, 74 frames at 640 × 514.
- `clips/scored-festival.mp4` runs the act at ordinary speed, 31 frames at 632 × 326.
- `screens/final-modern-phone-43.png` follows the roll from its first appearance to the copied wave.
- `screens/live-reply-festival-b-regular-phone-530.png` holds the flying queen over the smiling rug from Black’s seat.

The [live rehearsal](live.mjs) used local Chromium with a 390 × 844 touch viewport and a 1280 × 840 desktop viewport. Both seats ran in each of the four sets with and without close-ups, with original faces and with stand-in portraits. White’s seat showed Russian captions and Black’s showed English. These are emulated viewports and generated portraits.

| Capture | Pieces | Viewport | Samples | Smallest margin in CSS pixels |
| --- | ---: | --- | ---: | ---: |
| Rxa7 | 31 | Phone | 1,120 | 14.6 |
| Rxb6 | 31 | Phone | 1,120 | 26.5 |
| Rxg8 | 24 | Desktop | 1,120 | 52.2 |
| Rxa7 in Festival, with extra frames between beats | 31 | Phone | 2,264 | 16.5 |

[Mesh depth masks](../critic-sight/masks.js) found no overlap with the captions and no cropped actors or props in these 5,624 samples. The props stayed in sight in all 4,672 samples from grip through catch. At .530 in every close shot, the carpet’s embroidered face retained its whole visible area, at least 395 square CSS pixels. Both actors’ original expressions also stayed completely visible. The Modern tag took up at least 271 square CSS pixels. Live shots include all four numbered readings in both languages. The performance finishes with the rook on the destination tile, the queen retired and the props cleared.

## Geometry and regression tests

The [contact sweep](measure.ts) packs ten neighbours around a one-square run and twenty around a six-square run. Each route uses 192 combinations of cast, seat, face choice, angle and seed. The sweep looks for more than two shared grid cells between meshes at 60 cells per tile, adjusting for the retiring queen’s scale. It also measures portrait intrusion beyond .002 of a tile and checks clearance above the floor. The sweep skips joints within each actor, seams between parts of the rug, the tag fastening, intentional grips and contact with the sole. This is a sampled check. The [tests](carpet.test.ts) separately check the distance between actual glove vertices at both claps, the roll against each palm and the rug against the base during take-off.

Both sweeps passed with no flagged intersections or floor penetrations. The first checked 47,616 poses at 248 points throughout the act. The second added 15,360 poses at 80 points during the six-square approach. All 29 tests passed, including eight for this act and 21 for the surrounding props, dialogue, readings and sound. The strict TypeScript check below passed.

## Repeat the review

Run from the project root with Node, the project browser dependencies, FFmpeg and ffprobe. [The local Vite plugin](insert.mjs) skips performance hooks already in the game. The live harness adds depth labels in memory. The [evidence script](evidence.sh) stores 16 Gallery sheets and 128 full-screen stills under `screens/`, the films under `clips/` and the measurements under `.cache/`. Local outputs stay out of version control.

```sh
d=work/ru-carpet
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
bash "$d/evidence.sh"
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
MARKS="$(seq .026 .003 .263)" STEPS=6 DENSE=1 node --import tsx "$d/measure.ts"
STEPS=6 node "$d/report.mjs"
node --import tsx --test --test-concurrency=1 "$d/carpet.test.ts" \
  work/props/props.test.ts work/encore-writing/encore.test.ts \
  work/encore-writing/readings.test.ts work/ru-entracte-towers/towers.test.ts \
  work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext \
  --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler \
  --types node,vite/client "$d"/*.ts
```
