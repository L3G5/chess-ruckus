# Строевая подготовка · Drill practice

[Смотреть повтор · Watch the replay](https://l3g5.github.io/chess-ruckus/?clip=rxp-encore&set=festival&take=43&line=3&lang=ru)

На зарядке ладья командует пешке.
— Подбородок выше!
Пешка подпрыгнула.
— Ещё выше!
Пешка отдала честь галёрке, отскочила от пола и угодила прямо в свисток.
— А кто теперь ведёт зарядку?
— Пешка.
— А ладья?
— Выполняет.

At morning drills the rook lifts its chin half an inch. The pawn lifts everything.
“Higher!”
The pawn salutes the balcony, bounces off the floor and lands in the whistle.
“Which one’s the coach?”
“The little one in the whistle.”
“Then what’s that great big tower doing?”
“What it’s told.”

The game plays the whole sketch without adding a word. The second routine for a rook taking a pawn keeps `rxp-encore`, the title, [the first three exchanges](../encore-writing/index.ts) and [the shared and house readings](../ru-entracte-towers/towers.ts) in Russian and English. The pawn salutes on the way up and keeps a hand at the temple all the way down. By the end the pupil has the whistle and the coach has the homework.

## Score

The [performers](index.ts) and [sound](../ru-pair-foley/second.ts) use the action clock. The [slowed clock](../choreography/timing.ts) stretches the second leap.

| Action | Slow | Beat |
| --- | --- | --- |
| .212 | .138 | One shiny red whistle, conspicuously empty |
| .246 | .163 | The coach demonstrates a crisp salute |
| .313 | .218 | The pupil hops to eye level |
| .368 | .272 | Feet together |
| .421 | .339 | A finger goes up. So does the pitch |
| .509 | .523 | The [replay poster](../../src/library/pace.ts) holds the high salute |
| .592 | .680 | A flat landing after the high salute |
| .610 | .703 | A third trip upstairs |
| .715 | .806 | Feet first through the top of the whistle |
| .739 | .825 | A little gold pawn rattles behind the brass rim |
| .795 | .867 | The rook lands on the pawn’s square |
| .846 | .902 | The whistle gives an order |
| .883 | .926 | The coach jumps to attention |
| .924 | .953 | Back on the ground |

## Staging

- The coach stops exactly one square short. A small jump sets up the second one, over three times as high. At the top the pawn peeks down at the coach. The last rebound bends towards the whistle. Both sides use the same landing point. The pawn keeps its size until .638 and has vanished by .719.
- The [whistle](props.ts) has six meshes. The opening is cut into a red barrel. A dark recess makes the little gold pawn legible against both light and dark costumes. The near window turns towards the audience and a blue cord trails the whistle. The mouthpiece follows the actual head or mounted picture as the coach looks up. The barrel alone steadies for the catch. Three raised golden strokes mark each chirp even with sound off.
- An early version let the gold pawn disappear behind the rim when the coach turned. The shallow window keeps the little pawn in sight for the last salute. On the long file at g7, Black’s wide view put the airborne pawn directly over the whistle. Giving the pawn a small sideways arc clears the sightline. The [close-up](framing.ts) rises for the high salute and waits for the coach to answer.
- The Fantasy portrait needed extra space on the first and second landings. The pupil settles a little farther back while compressed. Both salute hands swing out around the brims. A short sweep keeps the human coach’s arms unfolded until the catch.

## Verification

The [eight regressions](roll-call.test.ts) cover the catalogue, both players’ hands, the open top of the whistle, the little pawn in its window, portraits, a full file of spectators, replay and reduction, and undo and redo in [three legal games](reply.ts). The combined run included the original exchanges, translations, props and [Foley](../ru-pair-foley/whistle.ts). All 29 tests passed. Strict TypeScript passed for this directory.

The [geometry checks](measure.ts) sample actual vertices in cells 1/60 of a square across and check portrait depth separately. The coach bites the mouthpiece. A glove can touch its own sleeve and parts of the whistle fit together. The checks found no unexpected contacts or dips below the board in the sampled poses. They can miss intersections between vertices or between frames.

| [Fixture](fixture.ts) | Neighbours | Casts | Poses per cast |
| --- | --- | --- | --- |
| Two squares at profile and oblique angles | 12 | 128 | 279 |
| Four squares looking straight up or down the file | 16 | 32 | 279 |
| Same file, portrait on the coach only | 16 | 16 | 279 |
| Same file, portrait on the pupil only | 16 | 16 | 279 |

The [gallery](gallery.sh) produced 16 sheets of 12 frames each, with regular and reverse portrait views at phone and desktop sizes. The minimum margin across the sheets was 6.03%. Two 30 fps clips use the actual gallery clock, 74 frames in 21st century and 31 frames in Fantasy. The [scored copies](scored.mjs) use the game’s stereo mix, allowing the final sound to finish.

The [live review](live.mjs) checks the real stage and dialogue with both camera seats, both zoom settings and with and without portraits. Across 6,992 frames there was no clipping or caption overlap. The whistle remained visible through the catch and the miniature pawn was visible during the final salute. In the close-ups the other pieces left the high salute’s expression unobstructed in both seats. On the wide phone board the pea can occupy as little as 6.5 square pixels. The full gesture and the answering hop also tell the story. A separate phone run confirmed all three original exchanges in both languages.

| Capture | Pieces | Screen | Frames | Smallest margin |
| --- | --- | --- | --- | --- |
| Black Rxg3 | 31 | 390 × 844 | 1,088 | 30.2 px |
| White Rxg7 | 31 | 390 × 844 | 1,088 | 12.8 px |
| Black Rxe4+ | 31 | 390 × 844 | 1,088 | 9.3 px |
| White Rxb7 | 29 | 1280 × 840 | 1,088 | 10.6 px |
| White Rxg7, Fantasy detail every .003 during the jumps | 31 | 390 × 844 | 1,552 | 12.8 px |
| Black Rxg3 without slow motion | 31 | 390 × 844 | 1,088 | 40.4 px |

## Rehearsal

Run from the project root. Evidence stays local in `screens/`, `clips/` and `.cache/`. The [Vite rehearsal](insert.mjs) leaves installed hooks in place.

```bash
d=work/ru-roll-call
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --test-concurrency=1 "$d/roll-call.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-entracte-towers/towers.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
DENSE=1 STEPS=2 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
for who in '' lead partner
do
  FILE=1 STEPS=4 SINGLE="$who" node --import tsx "$d/measure.ts"
  FILE=1 SINGLE="$who" node "$d/report.mjs"
done
FILM=1 bash "$d/gallery.sh"
GAME=reply MARKS=.246,.313,.421,.509,.601,.665,.739,.883 node "$d/live.mjs"
GAME=edge PHOTO=1 MARKS=.246,.509,.719,.883 node "$d/live.mjs"
GAME=centre LINE=3 MARKS=.313,.509,.739,.883 node "$d/live.mjs"
GAME=dense-rp DESKTOP=1 WIDE=1 MARKS=.313,.509,.739,.883 node "$d/live.mjs"
GAME=edge STYLE=festival DETAIL=1 WIDE=1 PHOTO=1 MARKS=.246,.509,.651,.739,.883 node "$d/live.mjs"
GAME=reply FAST=1 QUICK=1 node "$d/live.mjs"
for line in 0 1 2
do
  SHOTS=1 GAME=reply STYLE=modern LINE="$line" MARKS=.313,.509,.883 node "$d/live.mjs"
done
node "$d/probe.mjs" roll-call.test.ts
```
