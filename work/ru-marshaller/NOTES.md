# Ground crew · Наземная бригада

Пешка показывает коню, куда садиться. Конь думает, что с ним здороваются, и радостно машет в ответ. Пешка скрещивает жезлы над головой. Поздно. Потоком воздуха гасит оба огня, пешку вдавливает в доску. Из клетки выстреливает пружина. Конь идёт на посадку, пешка на взлёт. Конь прижимает наушник, стучит по клетке и всё ещё пытается вызвать Землю.

The pilot mistakes the landing signals for a friendly wave. The [original lines](../encore-writing/index.ts) also play on soft landings, an empty square and a missing crew. The [additional readings](../ru-entracte-pawns/pawns.ts) give us ground control, a very large mosquito, two dead torches and an unusually forgiving simulator. All lines, speaker orders and titles stay in place. The performance works without captions.

I read the sections on posture, pauses and animation in *Funny on Purpose* before blocking the scene. The pawn holds its stop signal and waits for the pilot to notice. *How to Write Funny Characters* on incompatible traits suggested the diligent marshaller and the oblivious pilot. *How to Write Funny* on pushing a contrast to its limit suggested giving the ground crew the highest flight.

## Timing

| Action time | Elapsed in slow motion | Stage business |
| --- | --- | --- |
| .158 | .101 | Both signal lamps light. Scarf streams behind the pilot. |
| .236 | .156 | The marshaller pulls the lights upright. |
| .291 | .199 | The pilot waves back. |
| .404 | .315 | The lamps clack together overhead, then hold an X. |
| .499 | .497 | Both palms hit the brakes. Air blows out the lamps. |
| .541 | .596 | The pawn is at its lowest. |
| .561 | .633 | A spring opens under the pawn. |
| .602 | .693 | The pawn leaves the spring, almost level with the pilot. |
| .646 | .743 | The spring snaps back. The pilot starts looking up. |
| .749 | .833 | The pilot touches down. |
| .847 | .903 | One ear to the radio, one fist rapping on the square. |

The X reads at .441 on the action clock, about .37 of elapsed slow motion. The spring is clearest at .604, about .695 elapsed. The times above use the game's [clock conversion](../choreography/timing.ts).

## Staging

- [The act](index.ts) faces the signal plane to the audience. One fist remains slightly forward so the bright sections can touch and separate in depth. The pilot's eye line goes from the pawn to the sky to the empty cell. The two actors trade altitude in separate lanes. The spring stays in the tile until its second, empty bounce is over.
- [The props](props.ts) read the current articulated hands. The lights dim into their dark casings. The spring uses the pawn's foot and floor in board space, so it stays vertical when the pawn stretches. The [scarf](scarf.ts) uses one mesh with fixed topology and a new curve computed from the action clock. Its folds, two stripes and split end follow the turn. [The radio](radio.ts) rides the articulated head. The microphone sits on the near cheek. Portraits omit the boom. The carved horse's framed photo already occupies an ear, so it also omits the pads.
- The first rehearsal let one dark wand pass across the pony's ear on the way up. Both handles now disappear into closed fists before the pawn spreads its arms. The second pass put the listening palm across a framed portrait and the knocking wrist below the tile. The carved knight now brings the palm around the back. The Festival fist turns onto its side to clear the wrist joint.

## Evidence

The [mesh review](measure.ts) uses the [cast fixture](fixture.ts) to rehearse a knight move of length √5 with eleven neighbors, then on an open board. It samples 213 times in 128 casts per board, varying all four sets, seats, camera angles, portraits, both starting knights and several pawns. It compares occupied cells on a 1/60-square vertex grid and checks portrait depth separately. The 54,528 samples had no unexpected flags. The check allows costume joints, hands on grips and ear pads, the swivel, and folds entering the collar as the scarf appears and disappears. Sparse vertex tests cannot prove clearance for every triangle or manual orbit.

Four [regression tests](marshaller.test.ts) cover flight clearance, the landing and exit, both grips, closest approach of the luminous tubes, the spring's attachment and release, the fist at board level, near-side radio placement, adding a single portrait to either actor, reduced motion, reversing actor order and seeking across other takes. The scarf retains its geometry and reproduces the same vertices after a rewind.

The [gallery review](review.mjs) made 16 sheets of 12 frames, including mirrored enlarged shots with synthetic portraits. The smallest sampled margin was 5.06% of the picture dimension. Silent 30 fps H.264 clips cover Modern in slow motion and Festival at regular speed.

The [live review](live.mjs) used legal moves from the [fixture list](../critic-sight/fixtures.js). Black played Nxf2 among 29 pieces and White played Nxf7 among 30 pieces on a 390 × 844 emulated phone. White played Nxd4 among 31 pieces on desktop. The samples cover both seats, both automatic camera settings, portraits on and off, Russian and English, and all four casts. There was no crop or caption overlap in 1,920 samples. During the X each individual light remained visible in all 576 depth measurements, down to about 48 square CSS pixels on the phone. The spring remained visible in all 288 measurements around full extension. A closer look at the Festival Nxf7 trajectory at intervals of .003 found a minimum margin of 4.2 CSS pixels to the board canvas edge. The paired phone stills in `screens/live-f7-festival-w-regular-phone-441.png` and `screens/live-f7-festival-w-regular-phone-604.png` show the stop and the takeoff. The pilot ended on the destination square with the pawn and props removed.

The registered sources passed strict TypeScript and 16 tests across the scene, shared props and dialogue. The rehearsal hook returned no transform on all three installed files. Each cast’s production phone sheet matched its rehearsal byte for byte.

## Reproduction

Run from the repository root. The local [Vite hook](insert.mjs) previews the links before installation. The runtime selects `marshaller` for `encores.n.p` in [the act map](../encore/index.ts), `marshallerProps` for `np` in [the prop map](../props/captures.ts), and the camera side in [StageProps](../props/index.ts) for this encore. The original prop test mark .252 still works. Screens, films, drafts and probe data stay local.

```sh
d=work/ru-marshaller
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test "$d/marshaller.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
node "$d/live.mjs"
GAME=f7 QUICK=1 node "$d/live.mjs"
GAME=f7 STYLE=festival DETAIL=1 node "$d/live.mjs"
GAME=sicilian DESKTOP=1 PHOTO=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```

During rehearsal use `node "$d/probe.mjs" marshaller.test.ts` and `DENSE=1 node "$d/probe.mjs" measure.ts` to sample the virtual imports. `node "$d/report.mjs"` groups any unexpected contact by frame.
