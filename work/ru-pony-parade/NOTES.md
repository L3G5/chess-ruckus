# Кто у нас тут пони? · Who’s the pony?

Королева подзывает коня морковкой. Подвези, мол. Подбросила угощение, закрыла глаза и ждёт, когда её понесут. Топ-топ-топ! Глянула вниз. Батюшки, сапоги-то на ней! А конь морковкой дирижирует. Тут королева как вскинет ногу! Морковка кувырком, коню прямо в рот. Торчит одна ботва.

The queen tosses her mount a carrot, shuts her eyes and waits for a ride. The knight catches it by the greens and conducts. Clop, clop, CLOP. The queen looks down. **Those are her boots.** One flying split knocks the baton out of the knight’s hand. He lands just in time to catch it in his mouth. The greens stick out.

The second knight takes queen routine keeps its ID `nxq-encore`, title, [original exchanges](../encore-writing/index.ts) and [four Russian and English readings](../ru-entracte-pawns/pawns.ts). The conductor plays the promise of being carried by the music. The queen’s own shoes answer the question about the stomping behind her. Her feet set the pace of the pursuit, whether the coachman has a wager on the race or the queen simply hit Follow. There’s no lettering on the props.

I read the passages on status and timing in *Funny on Purpose*, the royal in *How to Write Funny Characters* and physical comedy in *How to Write Funny*. The queen’s confident wait gives the audience time to spot the boots before she does. She gets the last kick. He still gets the carrot.

## Timing

The two columns are fractions of the same capture on the [action and slow playback clocks](../choreography/timing.ts). The [score](../ru-pair-foley/second.ts) uses action time. Use .65 on the slow clock for a poster of the tap.

| Action | Slow | What moves |
| --- | --- | --- |
| .181 | .116 | The queen holds up the carrot and summons her ride. |
| .218 | .142 | She tosses it and lifts her chin. |
| .318 | .222 | The knight catches the greens. A pair of striped stockings sprouts below her skirt. |
| .368 | .272 | First downbeat. The nearer boot hits the board. Eyes still closed. |
| .444 | .376 | The other heel lands. She looks down. |
| .500 | .500 | Both heels together. The knight makes a definite downstroke. |
| .572 | .651 | A split. The brass bell on the toe just touches the carrot tip. |
| .630 | .726 | Both boots hit the board again. The carrot turns end over end. |
| .736 | .823 | The queen and both shoes have cleared the tile. |
| .749 | .833 | The knight lands under the carrot with hands open. |
| .839 | .897 | A crunch and a mouthful of leaves. |

## Rig and revisions

* [The act](index.ts) uses the knight’s own path and the existing expression, hand, eye and body controls. The seed varies leap height, the turn of the head and the proud wait. [Each shoe](props.ts) bends at a knee under a striped stocking. Both knees share a level frame at the queen’s base, so a tilt of her shoulders leaves a planted heel on the floor. The boots, stockings, carrot and greens use six meshes in total.
* The queen offers the carrot in the hand nearer the camera. The toss passes between the actors’ actual grip points. At the high kick the tip is aimed at the moving bell. The carrot then travels in the knight’s direction of motion, turning toward the mouth as he lands. The greens follow the mouth after the root disappears. Every transform comes from the current pose and action time.
* In early rehearsals the queen hid behind the carrot and the knight ate it voluntarily. Moving the offer into the space between the two faces made it easier to see the change of hands. Giving the queen a well-aimed kick lets her answer the conductor. One Festival portrait still grazed the greens on the second upbeat. The knight now holds the leaves farther out during the flourish.
* In the first live trial of Nxd2, the standard camera cropped a performer or prop in 46 of 208 phone samples. The [scoped camera condition](framing.ts) selects the aerial knight framing already used for Flying lesson. That trial then passed with zero cropped samples, and the final crunch stayed in close-up. Reduced motion and the optional private performance skip the props.

## Checks

The [legal game](reply.ts) starts from the standard position. With seed 43 throughout, White takes the queen on e5. Black immediately takes the other queen on e4 with the encore. The [seven tests](pony-parade.test.ts) cover undo and redo, the timing of the clops and touchdown, the toe contact, the bite, continuous flight, reverse drawing order, rewinds, a single photo on either actor and reduced motion. Strict TypeScript and the 25 combined scene, prop, writing and sound tests passed.

The [geometry sweep](measure.ts) uses the [cast fixture](fixture.ts) with both colors, both starting files for the knight, both camera sides, two angles, portraits on or off and all four casts. It sampled 201 positions in each of 128 arrangements surrounded by neighboring pieces. All 25,728 positions cleared the floor, the other actors and the portrait checks within the probe tolerances. The probe counts shared cells on a 1/60-square vertex grid, increasing the resolution when the queen shrinks. It allows the designed grip, mouth, stocking and knee contacts. A sampled grid cannot guarantee exact triangle clearance for every manual orbit.

## Visual evidence

The [live check](live.mjs) compares the actual caption rectangle and [depth masks](../critic-sight/masks.js) with both actors and the props. Each row covers 26 action times in four sets, both seats, both zoom options and portraits on or off. White’s seat uses Russian, Black’s English. Each close-up boot area is the smallest visible area of either individual boot at .572 in square CSS pixels. Frame margins are in CSS pixels.

| Game | Cast | Viewport | Samples | Frame margin | Close-up boot area |
| --- | --- | --- | --- | --- | --- |
| White Nxd2 | 28 | 390 × 844 | 832 | 18.5 | 297.8 |
| White Nxd8 | 32 | 390 × 844 | 832 | 16.0 | 233.0 |
| Black Nxe4 | 31 | 390 × 844 | 832 | 19.1 | 326.3 |
| White Nxd8 | 32 | 1280 × 840 | 832 | 38.2 | 1311.3 |

All 3,328 samples cleared the frame and the dialogue box. The closest views kept at least 78 square CSS pixels of orange in sight from .181 to .779. On the full board, White’s view of Nxd2 in Modern and Medieval sees the carrot end-on at .779. The orange part is briefly as small as two square CSS pixels behind the greens. The mask counts were identical with the surrounding pieces removed. The phone runs also checked the live landing and removal of the queen.

The [gallery review](review.mjs) rendered 16 sheets of 12 stills. The smallest margin was 8.74% of the frame dimension. Local files under `screens/` include these examples.

* `final-festival-phone-43.png` shows the sequence in the small player.
* `live-dense-nq-festival-w-regular-phone-572.png` shows the kick on the 28-piece board with the Russian reply.
* `live-reply-court-b-portrait-phone-572.png` shows the same beat on the opposite seat with two locally drawn portraits and English captions.
* `final-modern-detailmovie-43.mp4` and `final-festival-desktopquickmovie-44.mp4` are silent H.264 clips at 30 fps, with 72 and 31 frames respectively. The [sound regression](../ru-pair-foley/score.test.ts) checks the score separately.

## Reproduction

Run at the repository root. The [rehearsal links](insert.mjs) step aside when [the act](../encore/index.ts) and [the props](../props/captures.ts) have been installed. Production also selects the near hand in [StageProps](../props/index.ts) and the aerial lens in [Show](../../src/art/show.ts). The local cache, screenshots, films and drafts are ignored.

```sh
d=work/ru-pony-parade
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/pony-parade.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-pair-foley/score.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
node "$d/live.mjs"
GAME=rank QUICK=1 node "$d/live.mjs"
GAME=reply PHOTO=1 node "$d/live.mjs"
GAME=rank DESKTOP=1 QUICK=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```
