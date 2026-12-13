# Сборная крепость · Flat-pack fortress

[Смотреть повтор · Watch the replay](https://l3g5.github.io/chess-ruckus/?clip=rxr-encore&set=modern&take=43&line=4&lang=ru)

В мастерскую пришла ладья.

— Вы мне только скрип уберите. Больше ничего!

Мастер повернул винт. Согнулась ладья. Ещё поворот, и ладья сама упаковалась в коробку. Мастер сел на крышку.

Скри-и-ип.

— Ну вот, опять!

— Это уже я.

---

A rook goes in for repairs.

“Just the squeak, please. Leave everything else alone.”

The fitter gives the screw a quarter turn. The customer bends double. Another turn and the rook packs itself for return. The fitter sits on the lid.

Creeeak.

“There it goes again!”

“That was me.”

---

This is the premise for the actors. The sketch plays entirely in gestures. The second rook-on-rook capture keeps `rxr-encore`, its title, [the original three exchanges](../encore-writing/index.ts) and [the shared and house readings](../ru-entracte-towers/towers.ts) in English and Russian. A squeak that changes owners also leaves the fitter with one unexplained spare part.

## Performance

The [two actors](index.ts) and [four moving meshes](props.ts) share the same [marks](marks.ts). The second column gives elapsed time on the [slowed clock](../choreography/timing.ts). The poster catches the customer's appeal to the audience.

| Action | Slow | On screen |
| --- | --- | --- |
| .246 | .163 | The fitter grips the red wings of the screw |
| .332 | .235 | One quarter turn folds the customer |
| .435 | .360 | The customer straightens up and buckles again |
| .500 | .500 | The screw comes free. The customer unwinds a whole turn |
| .576 | .657 | A carton springs open under the falling rook |
| .624 | .719 | The rook folds into the box |
| .657 | .754 | Both hands go up in a last appeal |
| .707 | .799 | The flaps close one after the other |
| .775 | .853 | The fitter sits on the seam |
| .795 | .867 | The box flattens and the rook lands on the destination square |
| .867 | .916 | The fitter folds in exactly the same way |

A square is the unit of length. Both hands follow points .537 squares apart. The wrists counter the turn and stretch of each body so the screw stays rigid between them. From the grip onward the screw follows the actual near fist, even under a portrait. The turn of the wings, the spring in the carton and the two flaps all follow the action clock directly. This makes a backward seek work without simulating the earlier frames.

The fitter stops 1.094 squares short. That leaves room for the customer's hands on a one-square capture. The fitter's gaze follows the customer up and then down into the carton. The felt sleeve drops a little on the upswing so the cheek clears the mitten. The carton stays on the destination square through the jump and follows the sole down to the board. The dark castle and red return arrow are raised shapes on both sides.

The [live shot](framing.ts) moves in by the first grip and holds through the final squeak. Seen up the file from behind, the fitter's crown used to hide the wince. The fitter now turns to the audience and lifts the chin a moment before the camera pulls away. The wider wooden portrait gets a smaller turn so its edge clears the shoulder.

## Verification

The [nine regression tests](flatpack.test.ts) cover both seats, backward seeks, the spare screw, contact with the lid and the return to a playable board. They passed with the 21 companion tests in the command below. Strict TypeScript checks passed.

- The [geometry sweep](measure.ts) sampled 284 poses in each of 192 casts, followed by 52 more poses per cast after the final turn changed. Ten neighbours surround a one-square capture and eighteen line a five-square file. The sweep compares mesh vertices on a grid of 60 cells per square, flags more than two unexpected shared cells and checks portrait penetration separately at a tolerance of .002 squares. Contact between gloves and screw is intentional. The tests check that grip against the screw's actual triangles. These sampled checks can miss events between poses.
- The [live review](live.mjs) covers four [legal 31-piece positions](reply.ts), both seats, portraits, regular faces and both zoom settings. Across 8,352 samples there were no frame or caption cuts. The screw or carton remained visible in all 7,328 samples at their active marks. In 42 close-ups with regular faces, no prop or neighbour covered the customer's expression at .657 or the fitter's at .867 and .904. Closed eyes on dark wood remain subtle. The smallest visible area for the active prop was about 591 square CSS pixels with zoom on. At 390 × 844 with zoom off, the carton briefly fell to 30 square CSS pixels as the fitter jumped onto it in the crowded Rxe5 position. The pictogram is intended for the close-up.
- The [gallery review](review.mjs) checks every vertex in 16 sheets of 12 frames each. The closest point to an edge left 8.1% of the frame dimension free. The [scored replays](scored.mjs) are `clips/scored-modern.mp4` at the slower speed and `clips/scored-festival.mp4` at normal speed. The script checks the [three squeaks](../ru-pair-foley/second.ts) against the action clock and compares each decoded onset to the original stereo samples. The lowest correlation across both exports was .9988.

## Rehearsal

Run from the project root. The [local Vite setup](insert.mjs) uses the installed hooks when available. Evidence stays in the ignored `screens/`, `clips/` and `.cache/` directories here.

```bash
d=work/ru-flatpack
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --test-concurrency=1 "$d/flatpack.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-entracte-towers/towers.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node "$d/probe.mjs" flatpack.test.ts
# To repeat just the turn, uncomment the following line.
# export MARKS="$(seq .789 .004 .995)"
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
for who in '' lead partner
do
  FILE=1 STEPS=5 SINGLE="$who" node --import tsx "$d/measure.ts"
  FILE=1 SINGLE="$who" node "$d/report.mjs"
done
unset MARKS
FILM=1 MIX=1 bash "$d/gallery.sh"
bash "$d/evidence.sh"
```
