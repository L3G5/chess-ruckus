# Параллельная парковка · Parallel parking

У Большого театра парковщик машет коню.

— Назад, назад… Вот тут, на пятачке, развернитесь!

Конь становится на носочек и делает пируэт. Парковщик хватается за голову.

— Да кто же так паркуется?!

— А вы покажите, как надо.

Тут и началось второе действие.

At the stage door of the Bolshoi, a parking attendant waves a horse into a tiny space.

“Back up. A little more. Now turn on a dime.”

The horse goes up on tiptoe and does a perfect pirouette.

“Who taught you to park like that?”

“Well, show me how.”

And that’s how the second act started.

## What the audience sees

The rook sets down a traffic cone, beckons with one hand, then waves both hands in alarm. The knight checks over a shoulder, reverses onto the point of the cone and waves back. The rook is appalled. A moment later the rook has taken the knight’s place, copied the pirouette and even remembered to bow. The cone folds flat under the second dancer.

The anecdote is for the two performers. The act keeps the title, `rxn-encore`, the [numbered exchanges](../encore-writing/index.ts) and the [Russian and English readings](../ru-entracte-towers/towers.ts). The knight uses both lefts, makes an extra lap and treats the frantic stop signal as a wave from a fan. The waltz reading gives the rook the most embarrassing possible reason to dance. The props carry no words.

## Timing

[Movement](index.ts) and the [score](../ru-pair-foley/score.test.ts) use action time. The second column uses the [slow playback clock](../choreography/timing.ts).

| Action | Slow | Beat |
| --- | --- | --- |
| .165 | .105 | The traffic cone hangs from the near glove. |
| .243 | .161 | The rubber foot meets the board. |
| .277 | .187 | A first reverse beep. The knight takes off. |
| .357 | .260 | A second beep. The cone slides under the knight. |
| .395 | .303 | The first waltz bass note lands on the rim. |
| .428 | .349 | Eyes shut, palms out, cone nearly half height. |
| .487 | .467 | A delighted wave and a horrified one. The [Gallery poster](../../src/library/pace.ts) holds here. |
| .542 | .598 | The knight whips round on the tip of the cone. |
| .609 | .702 | One full turn. The knight springs off. |
| .679 | .775 | The last of the knight disappears. |
| .721 | .811 | The rook lands on the same rim. |
| .746 | .831 | One arm high, the rook whirls round. |
| .795 | .867 | The cone flattens. The rook lands on the tile. |
| .910 | .944 | The attendant takes a bow. |

## Staging

- [One mesh](props.ts) carries a rounded rubber foot, two reflective bands and a hollow rim. The tip starts at the posed glove. After the slide the cone stays centred on the tile as the rook turns. A common compression curve moves the rim and each dancer’s base. Rewinding the flight uses the same geometry and material.
- The seed changes the height of the jumps and the tilt of the head in both salutes. A longer move brings the rook to the same stopping distance. On a short file the attendant takes a step back for the cone. The knight stays full size until .616. The rook plants both hands in the air, tries to regain composure and bows with eyes closed.
- The first Court trial brought a sleeve through a portrait during the raised salute. The knight now sweeps that wrist behind the muzzle and lifts the chin. Festival mittens need room on the way down. The human rooks keep their arms unfolded until both wrists have cleared the vest.
- From Black’s seat on Rxa7 a second knight once hid almost all the cone. A mark halfway between the performers lets that spectator lean aside. Rxb6 left just 0.4 CSS pixels above one hat. The [close shot](framing.ts) now rises with both jumps and holds through the second pirouette. The wide board uses the player’s own view.

## Legal games

[Both sequences](reply.ts) start on a standard board. The first rook capture of a knight is “Walk a straight line”. Black answers with “Parallel parking” while 31 pieces are still present. Undo and redo restore that exact pair.

| Seed | Game |
| --- | --- |
| 41 | 1. h3 a6 2. Na3 Nh6 3. Nb5 Ng4 4. Na7 Nh2 5. Rxh2 Rxa7 |
| 46 | 1. h4 h5 2. Rh3 Rh6 3. Na3 Na6 4. Nc4 Nc5 5. Nb6 Nb3 6. Rxb3 Rxb6 |

## Verification

The [seven regressions](parking.test.ts) cover legal play, undo and redo, every file length, both seats, the clean and optional exchanges, reduced motion, seeking across the exit, reversed draw order, single portraits, both landings, the rim against the glove and the close shot. The glove and rim came within .024 square at each grip mark. Strict TypeScript passed. All 28 tests passed across the act, scoring, props, exchanges and translations.

The [geometry probe](measure.ts) sampled 246 poses for each of 128 combinations of cast, angle, seat, seed and portrait setting. The [short file](fixture.ts) packs ten bystanders around both performers. A further 80 poses per combination checked the six-square approach with twenty neighbours. Across all 41,728 poses there were no unexpected contacts or dips through the board. The probe flags more than two shared vertex cells at 60 cells per square and portrait penetration over .002 square. It allows costume joints, the fingers around the cone and the base balanced on the tip. Sampling vertices cannot guarantee clearance between all triangles at all times.

The [Gallery](gallery.sh) produced sixteen sheets of twelve frames and two silent 30 fps films. Their smallest margins were 6.10% for the sheets and 7.43% for the films.

The [live review](live.mjs) tested both seats, both zoom settings, ordinary faces and stand-in portraits. Each of the first three rows covers all four sets. The last row follows the Festival jumps in steps of .003. None of the 5,584 samples showed cropping or overlap with the live captions. Of those, 4,480 sampled the cone between .165 and .739. It stayed visible throughout, with a minimum area of 403 square CSS pixels in close-up and 22 on the wide board. At .487 all sampled close-ups with ordinary faces showed each expression in full. The carved horse has no separate expression mesh.

| Capture | Pieces | Viewport | Samples | Smallest margin |
| --- | ---: | --- | ---: | ---: |
| Black Rxa7 | 31 | 390 × 844 | 1,120 | 2.9 px |
| Black Rxb6 | 31 | 390 × 844 | 1,120 | 23.6 px |
| White Rxh2 | 29 | 1280 × 840 | 1,120 | 3.7 px |
| Black Rxa7, Festival detail | 31 | 390 × 844 | 2,224 | 10.7 px |

## Rehearsal

Run from the project root. The [Vite rehearsal](insert.mjs) defers to installed hooks. The [evidence script](evidence.sh) writes 128 live stills and the Gallery sheets under `screens/`, silent films under `clips/` and measurement logs under `.cache/`. The shots at `screens/live-reply-court-b-regular-phone-487.png` and `screens/live-reply-court-b-regular-phone-721.png` show the two dancers taking turns in the same spot. See `screens/final-festival-phone-43.png` for the complete sequence.

```bash
d=work/ru-parking
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node --import tsx --test --test-concurrency=1 "$d/parking.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-entracte-towers/towers.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
MARKS="$(seq .026 .003 .263)" STEPS=6 DENSE=1 node --import tsx "$d/measure.ts"
STEPS=6 node "$d/report.mjs"
bash "$d/evidence.sh"
```
