# Drawbridge limbo · Лимбо под мостом

Ладья поднимается на башне и спускает мост перед самым носом коня. Конь прямо в воздухе ложится на спину. Уши пролезли. А подкова? Цок! Мост захлопнулся. Ладья уехала в подвал. Ключ, как назло, остался снаружи. Конь его поймал. И любезно показывает, у кого теперь просить разрешения на въезд.

The rook charges a toll. The knight tries going **under** the bridge. His ears make it through, then the golden shoe catches. The bridge slams shut, the tower drops its own guard into the cellar and the lock spits out the key. The knight catches it and offers a helpful little shrug.

The cellar, creaking note and warning about heads come from the [original exchanges](../encore-writing/index.ts). The [Russian and English variations](../ru-entracte-pawns/pawns.ts) gave me the business of hunting for the keys. Both actors bend to listen to a supposed prompter. There’s time to ask whether crawling costs less than riding, and the knight holds an absurd pose long enough for a fitness tracker to complain about inactivity. The ID `nxr-encore`, title, lines and speaker order are unchanged. There is no lettering on the props.

I read the relevant passages of all three supplied books before sketching. The section on sketch comedy in *Funny on Purpose* suggested cutting straight from the recovered key to the end. *How to Write Funny Characters* helped with the contrast between an officious guard and a traveler willing to bend every last bit of himself for a discount. The discussion of physical comedy in *How to Write Funny* suggested putting the toll collector at the mercy of his own machine.

## Timing

Times below use [action time](../choreography/timing.ts). The poster at .45 on the slow playback clock lands at .480 in the act.

| Action time | Business |
| --- | --- |
| .243 | The castle lifts the rook. One index finger goes up. |
| .333 | The knight pulls up. The guard lets the rope out. |
| .461 | Both stoop. The helmet or ears pass under the free end. |
| .515 | A last flick of the toe catches the underside of the planks. |
| .581 | The bridge snaps upright. Both of the guard's hands fly open. |
| .618 | The tower folds. The key tumbles out of the lock. |
| .659 | The knight catches the key in the nearer hand. |
| .667 | The guard hits the cellar floor. |
| .716 | The rook is gone. |
| .749 | The knight lands on the capture tile. |
| .854 | The knight shows off the key and turns up the other palm. |

## Rig

* [Act](index.ts) gives both actors their own tracks. Seeded variation changes the height of the leap, the rise of the tower and the two head tilts. The knight holds the backbend above the intervening pieces. All translation and rotation are functions of the move clock.
* [Scenery](props.ts) uses five vertex-painted meshes, including an arched door on each visible side of the tower. The shoulders of the drawbridge and the far glove anchor its rope. The red stud on the underside of the golden shoe is projected onto the approach axis. The bridge swings to the tangent of that stud, then closes as the glove releases the rope. The castle height follows the guard’s base.
* The key belongs to the knight's track so it can outlive the tower. During its flight the shared pass converts the moving lock’s position to the knight's space, adds the arc and blends into the true palm position. A different angle keeps the ring clear of the carved horse's portrait.
* [Encore dispatch](../encore/index.ts), [prop selection](../props/captures.ts) and [the fixed near side](../props/index.ts) register the second take. The [Vite hook](insert.mjs) rehearsed these links privately and steps aside when the production imports are present.

## Rehearsal notes

An early bridge had eight planks. From Black’s full-board view of Nxd5 the free end could hide the rider's entire head. In the close-up a sliver of the tip went out of frame as it snapped upright. Seven planks still reach the shoe and leave room to see the cause of the accident. The first key also crossed the knight's face. Turning the knight toward the viewer for the catch keeps the key at the side of the head. On the two human casts the guard starts with folded arms, so one wrist now comes forward before the other.

A second test in the 29-piece game exposed the opposite problem. From above the rook the deck covered the shoe entirely. Offsetting the hinge by .145 square and raising the guard's chin brought both expressions and the shoe back. The tower saves its last rise for the lowering of the bridge. On the carved set a final correction pulls the wrist back .055 square while the rope comes out.

## Checks

The [regressions](drawbridge.test.ts) check dispatch, appearance and motion, the landing, slow time, reduced motion and deterministic replay. They project the real knight and shoe vertices into the hinged deck, check both ends of the rope and track the key between the lock and glove. They also try one portrait at a time and switch to other captures before seeking backward.

The [mesh sweep](measure.ts) uses [the door-knock studio](../ru-door-knock/model.ts) and [the contact helpers](../ru-angle/contact.ts). It tests both seats and two viewing angles with and without portraits. Each of four casts and four seeds gets 211 samples among eleven neighbors. It flags more than two overlapping cells of 1/60 square, excluding intentional contacts at the joints, and checks penetration of the portrait surface separately. All 27,008 positions passed. Another 832 checks of the carved wrist cover .207 to .243. This is a sampled vertex test. Triangle intersections between samples can escape it.

The [board review](live.mjs) played three legal captures with all 32 pieces still present and a fourth with 29. It uses [the camera review fixtures](../critic-sight/fixtures.js) and [depth masks](../critic-sight/masks.js). White performed Nxd5 and Nxh6 at 390 × 844. Black performed Nxb4 at 390 × 844 and Nxa3 at 1280 × 840. Each game checked both seats, full board and automatic zoom, all four casts and both portrait settings. Screenshots include the Russian and English captions and the review checks that the landing tile belongs to the knight after the capture.

Across 2,944 measurements at 23 action marks, there was no crop or overlap with a caption. Both actors' heads, the tower, the planks and the shoe had visible pixels in all 1,536 samples from .243 to .581. At the five marks covering the duck and kick, the smallest visible area of the shoe was 175.9 square CSS pixels in close-up and 25.3 on the full board. At other points a sliver of shoe could measure only 3.7 on the full board. Facial details and portraits can turn away from the player, especially on the carved horse with its portrait fixed to one cheek. Different games or manual angles can change visibility. The last carved wrist adjustment during the approach was checked in the mesh sweep after the board review.

The [replay review](review.mjs) saved 16 sheets of 12 frames across four casts, both sides, enlarged and normal views, phones and desktops, with and without synthetic portraits. The minimum sampled margin was 9.59% of a picture dimension. The two silent 30 fps clips cover the slow Modern take and a quick Festival performance. Labels are confined to the sheets. Frames, video and measurement logs stay local in `screens/`, `clips/` and `.cache/`.

## Reproduce

The scoped TypeScript check and all 28 tests in the listed suites passed. Run these commands from the repository root in Bash. The browser reviews use a loopback server. FFmpeg is needed for the films only.

```sh
d=work/ru-drawbridge
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/drawbridge.test.ts" work/props/props.test.ts work/choreography/choreography.test.ts work/encore-writing/{readings,encore}.test.ts work/ru-entracte-pawns/pawns.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
FILM=1 bash "$d/gallery.sh"
bash "$d/board.sh"
```
