# You must be this tall · А ну-ка, к ростомеру

Ладья показывает пешке, до какой отметки надо дорасти. Пешка тянется изо всех сил. Не хватает. Тогда под пешкой раскрывается домкрат. Планка ростомера качнулась, и у ладьи подогнулись коленки. Ладья пытается выпрямиться. Щёлк! Ещё на деление ниже. Пешка перепрыгивает на её клетку и ладошкой показывает, какого роста была ладья. Вот такусенькая.

The rook insists on taking the pawn's height. The trouble is the other end of the measuring bar. Every inch the pawn gains comes off the rook. The rook makes one last attempt to stand up straight and the jack clicks up another notch. On landing, the pawn copies the gatekeeper's gesture a few inches off the floor.

The idea came from the reply about the gatekeeper’s knees in the [original exchanges](../encore-writing/index.ts). The [Russian and English additions](../ru-entracte-pawns/pawns.ts) have a child trying to get in free, a grown-up who needs a hand, a lookout spotting a flattened enemy and a very short window to verify a questionable height. The moment on the jack works for all four. The title, `pxr-encore` ID, cast, speaking order and lines are unchanged.

I read the sections about status, short sketches and pauses in *Funny on Purpose*. The pawn takes over the rook’s measuring gesture in the final shot. The discussion of character through actions in *How to Write Funny Characters* suggested giving the rook a moment of satisfaction after the failed attempt. *How to Write Funny* on physical comedy helped me settle on one machine whose operation explains the absurdity of the rule.

## Action

| Action time | Elapsed on the slow clock | Mark |
| --- | --- | --- |
| .144 | .091 | The yellow ruler pops up. |
| .218 | .142 | The arms extend. |
| .288 | .196 | Two red pads settle. The pawn squints. |
| .396 | .305 | The first lift barely levels the bar. |
| .451 | .388 | The rook straightens up and points. |
| .515 | .538 | The jack opens. The rook flings out both hands. |
| .557 | .626 | The rook fights back. |
| .594 | .682 | One last click. The pawn shows both palms. |
| .656 | .753 | The gauge folds away. The pawn crosses. |
| .795 | .867 | Touchdown on the rook’s tile. |
| .853 | .907 | The pawn shows how tall the rook was. |

The [replay poster](../../src/library/pace.ts) uses .68 on the elapsed slow clock. The game converts between the clocks with [actionTime and clockTime](../choreography/timing.ts).

## Construction and rehearsal

* [The act](index.ts) faces the actors partway toward the viewer. The seed changes the height, the rook’s wobble and the final tilt of the pawn’s head. The first pass kept both in profile and hid the arms against the bodies. The second opened the arms too far into the bar. Each side now has its own reach. The wide Festival portrait gets an extra bend in the path on a crowded rank.
* [The prop](props.ts) reads the tops of both articulated heads after posing. The bar extends between two level pads, each hinged at the actual height of its owner. The jack has a pair of fixed-length arms. Their ends slide along the caps as the pawn rises. The upper cap releases the pawn at .621. The post and jack clear by .656.
* The large red disc hid the Modern pawn’s expression in an early full-board rehearsal. The human casts now have narrower pads and a post .065 square toward the back. A sweep between .594 and .633 also caught a brief crop on the old retraction path. Folding at the final angle lets the high plate slip away without driving the pivot above the actors.
* Black’s view of fxe6 in the 26-piece game revealed a second obstruction. At .396, looking down on the full board, the Court pawn’s eyes disappeared under the red disc. The bare pawn now gets a smaller pad. A pawn wearing a portrait keeps the wider one to fit its frame.
* The runtime imports `gatekeeper` into [encores.p.r](../encore/index.ts), `gatekeeperProps` into [the prop map](../props/captures.ts) and keeps one side throughout the move in [StageProps](../props/index.ts). The [private Vite hook](insert.mjs) rehearsed these links before registration. It leaves the installed links untouched. The first capture still has the knock at the door. The third has a broom.

## Checks

The [regressions](gatekeeper.test.ts) check the rejection, squash, failed recovery, monotone exit, landing, clock conversion and reduced motion. They also compare both pads against head vertices inside the disc, verify the hinge positions and lift arms, change portraits one at a time, reverse actor order and rewind across other takes. All 27 tests in the scoped suites below passed with the registered files. The scoped TypeScript check passed too.

The [gallery](review.mjs) produced 16 contact sheets of 12 frames, across four casts, both camera sides, regular and enlarged views and synthetic portraits. The smallest sampled margin was 7.69% of a picture dimension. Silent 30 fps films cover a slow Modern take and quick Festival take. The small time labels belong only to the contact sheets. The old and new pictures, films and measurement logs stay local under `screens/` and `.cache/`.

The [mesh probe](measure.ts) sampled 215 positions each for 128 combinations of cast, seed, seat, camera angle and portrait setting. It ran once on an open board and once with twelve neighbors around the two actors. All 55,040 samples passed. The probe flags more than two shared vertex cells on a grid of 1/60 square and measures penetration into portrait surfaces separately. It allows intended joints, the caps against the base and the measuring pads against the heads. Sampled vertices and times can miss triangle intersections.

The [live review](live.mjs) replayed three legal captures with all 32 pieces still on the board. White played gxh6 on the edge and exd5 in the center at 390 × 844. Black played gxh3 on desktop. A fourth game at phone size put Black on fxe6 among 26 actors. Each live screenshot run also verified the pawn's final square and the removal of the rook and props.

Nineteen positions for each cast, portrait setting, seat and zoom setting made 2,432 measurements, with no detected crop or caption overlap. At the twelve marks from .218 to .606 the bar and each pad were visible in all 1,536 samples. Both actors retained visible expression pixels whenever portraits were off. The smallest visible bar and single pad measured about 225 and 47 square CSS pixels respectively. The pads deliberately cover part of the head silhouette. The smallest visible fraction of a head at a steep angle was 20.2%. Facial details are tiny with the whole board on a phone. Visibility in other games and manual views may differ.

## Reproduce

The probes build on [the marshaller review](../ru-marshaller), [the door-knock studio](../ru-door-knock/model.ts), [contact helpers](../ru-angle/contact.ts) and [live depth masks](../critic-sight/masks.js). Run from the repository root. The browser servers bind to loopback. FFmpeg is needed only for the films.

```sh
d=work/ru-gatekeeper
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/gatekeeper.test.ts" work/props/props.test.ts work/choreography/choreography.test.ts work/encore-writing/{readings,encore}.test.ts work/ru-entracte-pawns/pawns.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/gallery.sh"
GAME=gate-h6 node "$d/live.mjs"
GAME=gate-h3 DESKTOP=1 PHOTO=1 ROW=1.45 node "$d/live.mjs"
GAME=gate-d5 PHOTO=1 ROW=.48 node "$d/live.mjs"
GAME=dense-pr WIDE=1 node "$d/live.mjs"
```
