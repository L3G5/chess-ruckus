# Launch window

— Утренняя газета!

— Мне на самый верхний этаж!

Газета летит вверх. Верхний этаж тоже. Шлёп! Газета летит обратно. Разворачивает её почтальон, а на первой странице уже репортаж с места запуска.

“Morning paper!”

“Top floor, please!”

The paper goes up. So does the top floor. The paperboy catches the rebound. His paper has already run the story.

This little story is the premise for the silent action in `bxr-encore`, the second bishop takes rook capture. The existing dialogue stays as written.

## The late edition

The rook points up twice, then holds out both hands. The bishop winds up and throws. The rook takes off before the paper arrives. The roll catches the underside of the tower and bounces right back. The bishop opens the paper to find a cartoon of the same launch beside a crescent moon. The cartoon takes off too.

The bishop's “source higher up” is now halfway to the moon. The front page is already out of date by the time the bishop reads it. For the rooftop siege and satellite readings, the hopeless reach is the joke. The newspaper and cartoon use no words. The [original exchanges](../encore-writing/index.ts) and [additional readings](../ru-entracte-towers/towers.ts) still belong to the same scene. The [regression tests](launch-window.test.ts) check every cast against its existing scripts.

## Playing the scene

The [choreography](index.ts) and [sound](../ru-pair-foley/second.ts) use action time. The slow column uses [the playback clock](../choreography/timing.ts). A poster at .908 on that clock shows the article a moment before its subject takes off.

| Action | Slow | Beat |
| --- | --- | --- |
| .207 | .134 | The bishop shows the roll. The rook points to the top floor. |
| .326 | .230 | The paper crosses behind the throwing shoulder. |
| .398 | .307 | The bishop releases it. The rook crouches. |
| .417 | .333 | The top floor goes up. |
| .533 | .580 | The rolled edge taps the plinth. Both characters flinch. |
| .612 | .705 | The paper tumbles back through the air. |
| .672 | .768 | The bishop catches it between two palms. |
| .749 | .833 | The rook disappears. |
| .752 | .835 | The broadsheet snaps open. |
| .795 | .867 | The bishop lands on the vacated square. |
| .864 | .914 | The tiny rook takes off from the picture. |

## Construction

* The [paper](paper.ts) is one strip. It unwraps from a spiral and bends between the hands. The reverse has columns of ink and a scarlet band. The front page carries a crescent, stars and a three-dimensional cartoon. The strip, moon and cartoon occupy three meshes. Four puffs and a burst below the plinth bring the total to eight.
* The [throw](props.ts) follows the bishop's actual glove, moves into board space in flight, then comes back to the palms. At the tap, the upper rim reaches the near edge of the rook's base. Moving the contact away from the centre kept the paper in sight from the high seat. A full turn on the way back shows how the roll got back to the paperboy.
* A broadside catch in early rehearsals brushed the pieces in the next file. The bishop now catches facing the rook and turns while opening the paper. The Festival sleeves drop low to clear the next pair of mittens. The human rook raises one wrist before uncrossing the other.
* The [camera predicate](framing.ts) lets [Show](../../src/art/show.ts) share the airborne knight framing. Before that change, the Festival test on Bxb7 had ten cropped samples and four where the dialogue covered part of the rook. On Bxa8, 32 samples clipped the launch. The camera now allows more room above the last rank and waits for the front page before pulling out.

## Watching it in a game

With seed 47, play [the reply](reply.ts) from a standard board.

```text
1. g3 g6 2. Bg2 Bg7 3. b3 b6 4. Bxa8 Bxa1
```

White gets “The walls have ears”. Black replies with “Launch window” while 31 actors are still present. The tests check that undo and redo return to the right scene, and that the third reading still goes to “The upstairs neighbors”.

The [live board review](live.mjs) uses 28 instants for each combination of four sets, two seats, two zoom settings and two portrait settings. The white seat uses Russian and the black seat uses English. The portraits are generated smiley faces. Each row below covers 896 samples. No samples had an actor or prop clipped by the frame or covered by the dialogue.

| Move | Actors | Display | Smallest frame margin in CSS pixels |
| --- | ---: | --- | ---: |
| Bxb7 | 27 | 390 × 844 | 16.5 |
| Bxa1 | 31 | 390 × 844 | 12.7 |
| Bxa8 | 32 | 390 × 844 | 12.1 |
| Bxa8 | 32 | 1280 × 840 | 34.6 |

The phone close-ups kept at least 84 square CSS pixels of the paper visible across the sampled beats from .178 through .894. With the full board in view a bystander can cover part of the roll. At its smallest, the visible area was about 15 square CSS pixels. Both the crescent and the printed rook remained visible from .752 through .870 in the sampled views. Their details are easier to read in close-up.

The [geometry review](measure.ts) samples 207 poses with each of 128 casts and 57 poses with each of 32 long approaches. The short approach packs 14 adjacent squares with bystanders. The probe counts coinciding vertex cells at 60 cells per square and flags more than two cells of overlap. It allows the grip, raised ink and overlapping clouds. A separate portrait check flags penetration over .002 square. This samples likely trouble spots. It cannot establish clearance between every triangle at every camera angle. The regression for the tap checks the actual plinth triangles, requiring the centre of the upper rim to come within .01 square.

## Reproducing the review

Run from the project root with the project dependencies, browser and ffmpeg installed. The commands use the installed links in the game. Generated files and Vite caches stay under this folder.

```sh
d=work/ru-launch-window
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test "$d/launch-window.test.ts"
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
DIST=6 MARKS="$(seq .043 .004 .269)" node --import tsx "$d/measure.ts"
DIST=6 node "$d/report.mjs"
bash "$d/evidence.sh"
```

The evidence script writes 216 phone stills and 16 gallery sheets to `screens/`. The [gallery review](review.mjs) also makes two silent clips at 30 fps.

### Selected frames and clips

* `screens/live-dense-br-festival-w-regular-phone-541.png` for the tap
* `screens/live-dense-br-court-b-regular-phone-855.png` for the front page
* `screens/live-reply-medieval-b-portrait-phone-855.png` for a portrait in the crowded opening
* `screens/live-corner-wide-festival-b-regular-phone-541.png` for the unzoomed corner
* `screens/final-festival-phone-43.png` for the twelve gallery poses
* `clips/final-modern-detailmovie-43.mp4` for the slow replay
* `clips/final-festival-desktopquickmovie-44.mp4` for the normal speed replay
