# В зале один зритель · An audience of one

В районном Доме культуры гастролирует королева. Выглянула из-за кулис. В зале одна пешка.

— Один билет продали?

— Ни одного. Это наш хлопальщик. Мы ему за каждый хлопок платим.

Королева вышла на поклон. Пешка хлопнула и на ладонь подскочила над креслом.

— Погромче!

Хлоп! Уже выше спинки.

— А теперь овацию стоя!

Пешка взмахнула руками и повисла на люстре. Королева от восторга хлопнула в ладоши и тоже взлетела.

С люстры раздался возмущённый голос.

— А вы-то куда?! Вы же на окладе!

## English adaptation

The Queen’s touring the provinces. She peeks through the curtain at the local Palace of Culture. One pawn in the whole auditorium.

“We sold one ticket?”

“None. That’s our professional clapper. We pay him by the clap.”

She takes a bow. He claps and lifts six inches out of his seat.

“Louder!”

Clap! He clears the back of the chair.

“Now give me a standing ovation!”

One more clap and he’s dangling from the chandelier. Delighted, the Queen puts her hands together. Up she goes.

An indignant voice from the chandelier.

“Where do you think you’re going? You’re on salary!”

## On the board

The anecdote is a rehearsal idea. The actors perform without words. The clip keeps its title, ID `qxp-encore`, [three regular exchanges](../encore-writing/index.ts) and [two additional exchanges for each cast](../ru-entracte-royals/royals.ts) in Russian and English. The Queen’s first and third captures still play “Bouquet for one” and “Coat check”.

The [Queen](index.ts) bows, listens, then demands a little more with both hands. The spectator looks down at his feet after the first clap. The second takes him twice as high. On the third, his white gloves sprout goose feathers and his eyes go wide. The Queen looks up and applauds him back. For one short hop she has a matching pair of wings. She lands, hides her hands behind her back and checks whether anybody noticed.

| Action | [Slow clock](../choreography/timing.ts) | Beat |
| --- | --- | --- |
| .204 | .132 | The Queen bows with her eyes shut. |
| .288 | .196 | The first clap lifts the Pawn off his square. |
| .419 | .336 | Another clap, another hop. |
| .507 | .518 | The third clap sends him up for good. |
| .562 | .635 | The [Gallery poster](../../src/library/pace.ts) catches both wings open. |
| .606 | .698 | In Court and Festival, one fist grabs the chandelier ring. The free hand keeps flapping. |
| .616 | .710 | The Modern Pawn gets the shot from above with a red camera in his teeth. |
| .633 | .729 | Two Medieval doors swing open under the flying Pawn. |
| .667 | .764 | The doors hit their stops. |
| .726 | .815 | The Queen answers with a single clap. |
| .766 | .846 | Two little wings appear on her hands. |
| .795 | .867 | She looks down in midair. |
| .864 | .914 | She lands on the captured square. |
| .917 | .948 | She slips both hands out of sight. |

## The mechanics

- The [clap](index.ts) brings the palms together edgewise. The carved gloves, Festival mittens and human hands have different sockets, fingers and clearance in front of the face. Each applause beat holds the palms together briefly. The seed changes both jumps, the height of the flight and the tilt of the characters’ heads.
- The [props](props.ts) use the posed hands, head and board coordinates from each frame. The chandelier stays above the spectator until he catches it. Its pull ring then follows the raised fist. The castle stays upright while its two doors pivot independently. The Modern camera opens on a short bar whose inner end stays against the lips or the surface of a portrait. At most five prop meshes draw together.
- The Pawn remains full size through .665 and shrinks continuously to zero at .784. [The shot](framing.ts) rises with him. The Queen follows him across the tile on her much shorter hop. Her wings disappear before the landing.
- [Two standard openings](reply.ts) put 31 pieces on the board. With seed 42, play 1. e4 e5 2. Qh5 Nc6 3. Qxh7 Nf6 4. Qxg7. With seed 44, play 1. e4 e5 2. Qh5 Qg5 3. Qxh7 Qxg2. The first game gives White a one-square approach and the second gives Black three squares. Both keep the preceding capture in the live history.

## What changed in rehearsal

The Festival Queen’s mitten crossed into a neighboring file during the first request for more applause. She now turns the palm and draws her elbow in. Her smaller pair of feathers originally disappeared into the mittens as they folded. They sit just in front of the glove and she jumps higher to clear the back rank. The tall portrait frames also needed a wider reach around the chandelier.

The Modern camera initially shrank into the jaw as it came out. Its housing now travels along a narrow bar fixed at the mouth, with room for the lip of a photo frame. The [depth check](live.mjs) counts the eyes and brows separately from the lips on both human casts. The camera deliberately covers part of the mouth.

## Evidence

[The Gallery rehearsal](review.mjs) produced 16 sheets of 12 frames each across four casts. All 192 stills kept at least 7.19% margin. The [four films](scored.mjs) run at 30 frames per second and include the [game’s stereo cues](../ru-pair-foley/second.ts). Each sound mark was checked against its gesture before encoding.

| Local file | Playback | Size | Frames | Smallest margin |
| --- | --- | --- | ---: | ---: |
| `clips/scored-court.mp4` | Slow | 640 × 514 | 74 | 7.43% |
| `clips/scored-modern.mp4` | Slow | 640 × 514 | 74 | 7.42% |
| `clips/scored-medieval.mp4` | Slow | 640 × 514 | 74 | 7.48% |
| `clips/scored-festival.mp4` | Ordinary | 632 × 326 | 31 | 9.91% |

The [live rehearsal](live.mjs) uses Chromium with emulated 390 × 844 touch and 1280 × 840 desktop viewports. It includes both seats, Russian and English captions, the original faces and stand-in portraits, and both the wide board and the close shot. Each pass samples the scene’s [rendered mesh depths](../critic-sight/masks.js) at 100 pixels per square. The reported margins use CSS pixels. The reviewer checks the destination, the retired Pawn and the empty prop layer at the end of every live take.

The first Qxg2 pass lost seven pixels of chandelier at the upper edge on Black’s phone. The [camera](framing.ts) now rises and widens for the catch. On the wide desktop board, the caption planner reserved both heads but missed the wingtips. It now projects their outer edges and the top of the chandelier. In Qxd2+ viewed from White’s side, the chandelier originally hid most of the Queen’s expression at .562. It enters from the side before swinging into the Pawn’s hand. At .562 the Queen now retains her entire visible expression in that view.

| Game | Pieces | View | Samples | Minimum margin in CSS pixels |
| --- | ---: | --- | ---: | ---: |
| Qxg7 | 31 | Phone | 1,312 | 13.5 |
| Qxg2 | 31 | Phone | 1,312 | 13.2 |
| Qxd2+ | 29 | Desktop | 1,312 | 46.0 |
| Qxg7 with additional samples between beats | 31 | Festival on phone | 1,648 | 13.1 |

No actor or prop crossed the screen edge or a caption in these 5,584 samples. At the first full wingbeat in every close-up with the original faces, the Pawn’s eyes remained completely visible. The wings and the set-specific prop remained in sight in all 1,584 samples taken at .562, from .589 to .686, and from .784 to .829. All five exchanges also ran in both languages on the Modern set.

## Contact checks

[The geometry sweep](measure.ts) places ten neighbors around a one-square run and twenty around a six-square approach. Each run uses 192 combinations of cast, viewing angle, seat, seed and portrait option. The checks flag more than two shared vertex bins at 60 bins per square, resample contacts as the Pawn shrinks, and measure portrait intrusion beyond .002 of a square. They also check for floor penetration. This is a sampled check. It skips the joints within an actor, seams between prop parts and intentional contact with the gloves and mouth.

[Eight tests](ovation.test.ts) also verify the gap between actual palm vertices at each clap, the chandelier ring in the fist, attachment of the camera and feathers, the gate’s fixed hinges, mid-scene seeks in either draw order, single portraits and both playback clocks. The test allows .023 of a square between the nearest palm vertices at each clap.

The one-square sweep checked 43,200 poses. The six-square sweep added 12,864 during the approach. Neither flagged a collision, a portrait intrusion or a floor penetration. The eight tests here and 22 related tests of props, dialogue and sound passed, along with the strict TypeScript check.

## Repeat the review

From the project root, use the project browser dependencies, Node, FFmpeg and ffprobe. The [rehearsal plugin](insert.mjs) skips hooks already present in the game. The [evidence script](evidence.sh) saves 16 Gallery sheets and 140 full-screen stills in `screens/`, the four original films and four mixes in `clips/`, and the depth measurements in `.cache/`. The logs, images, films and browser caches stay local.

```sh
d=work/ru-ovation
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
bash "$d/evidence.sh"
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
STEPS=6 DENSE=1 MARKS="$(seq .02 .003 .218)" node --import tsx "$d/measure.ts"
STEPS=6 node "$d/report.mjs"
node --import tsx --test --test-concurrency=1 "$d/ovation.test.ts" \
  work/props/props.test.ts work/encore-writing/encore.test.ts \
  work/encore-writing/readings.test.ts work/ru-entracte-royals/royals.test.ts \
  work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext \
  --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler \
  --types node,vite/client "$d"/*.ts
```
