# Стоп! Снято! · Cut!

[Смотреть повтор · Watch the replay](https://l3g5.github.io/chess-ruckus/?clip=qxb-encore&set=modern&take=43&line=3&lang=ru)

Снимают финал. После второго дубля королева не выдержала.

— Слон, вы же умерли! Что вы всё на меня поглядываете?

— А вдруг вам не нравится?

— Смотрите, как надо.

Слон хлопнул хлопушкой. Королева всплеснула руками и рухнула замертво. На площадке тишина.

Королева приоткрыла один глаз.

— Ну как?

---

It’s the last scene. Two takes in, the queen has had enough.

“Bishop, you’re dead. Why do you keep peeking?”

“To see if you like it.”

“Here. Watch.”

The bishop snaps the clapperboard. The queen throws up her hands and drops dead. The whole set goes quiet.

The queen opens one eye.

“Well?”

---

This is the actors’ premise. The [performance](index.ts) tells it without words. The game keeps the second queen–bishop capture, `qxb-encore`, its title and all five readings for each set. The [original three](../encore-writing/index.ts) include the bishop’s dwindling supply of last words. The [shared reading and each house reading](../ru-entracte-royals/royals.ts) include the request for a demonstration and the mattress ad.

## Three takes

The first column follows the [action](marks.ts), the second the [slow playback clock](../choreography/timing.ts). The [score](../ru-pair-foley/second.ts) passes the clapper to the bishop and the curious little peep to the queen.

| Action | Slow | Beat |
| --- | --- | --- |
| .247 | .164 | First clap. The bishop is still making a point. |
| .332 | .235 | The last word lasts long enough for a grand swoon. |
| .365 | .269 | He looks to see how it went. |
| .411 | .324 | She raises the rail. Up he pops. |
| .487 | .467 | The second clap cuts off another speech. |
| .515 | .538 | He folds in half the time. |
| .532 | .577 | Caught peeking again. |
| .578 | .660 | The poster catches him grabbing the raised rail. |
| .623 | .718 | The bishop calls cut. |
| .688 | .783 | The queen demonstrates a proper swoon. He takes the slate and waves. |
| .730 | .818 | He bows. She peeks. |
| .778 | .855 | The bishop and slate have gone. |
| .864 | .914 | The queen lands and acknowledges her audience. |

The [clapperboard](props.ts) uses two rigid meshes. The slate has a brass pivot, a red grip and three chalk tally marks. Its striped rail has a ferrule for the bishop’s fingers. The slashes form chevrons when the rails meet. Everything is built in geometry on both faces, including the red recording light.

The queen’s wrist drives the hinge until the third clap. Both wrists hit their marks from .578 through .623. The hands compensate for the lean and stretch of the costumes. At .623 the bishop takes the weight, holding the opposite end through the bow. The slate follows the new owner out. Either actor may draw first, even when seeking backwards.

On a crowded rank the queen stops 1.171 squares short and offers the slate on the camera side. The pieces flanking a diagonal stand closer to the path, so the queen stops 1.564 squares short and extends her arm between the two performers. She tucks the nearer arm on the jump. A wider gesture in the empty theatre lets both actors lean farther back. The [live camera](framing.ts) follows the crown up and holds the reaction through the landing.

## Verification

The [eight tests](slate.test.ts) exercise the catalogue, legal captures, gestures, contacts, seeks, portraits, neighbouring pieces, camera and score. Each glove has to reach its authored grip within .000001 squares. A [separate check](contact.ts) compares the knuckles to the triangles of the sculpted handle or rail with a .01-square tolerance. The transition at .623 must be continuous in both draw orders.

The [geometry review](measure.ts) sampled 316 poses for each of 128 casts across an empty board, a packed rank, a diagonal and a four-square file. The [fixture](fixture.ts) places ten neighbours around the short rank, twelve around the diagonal and sixteen around the file. The review flags more than two unexpected shared vertex cells on a grid of 60 cells per square. It also checks the floor and probes the inside of each portrait to .002 squares. Sampling cannot rule out contacts between measurements.

The [live checks](live.mjs) used [four legal openings](reply.ts) leading to Qxe6, Qxe3, Qxd6 and Qxa6. Each position had 31 pieces before the second capture. Tests covered both seats, four sets, synthetic portraits, ordinary faces, both zoom choices and a second pass on the diagonal at normal speed. The first three positions ran at 390 × 844 and the long capture at 1280 × 840.

- In a first run the queen’s crown went about 2.5 CSS pixels beyond the top of the frame during the jump. With the extra headroom, all 10,488 samples cleared the frame and the captions.
- The slate remained visible in all 6,552 samples from .177 through .708. Its smallest visible area was about 1,324 square CSS pixels in a close-up and 105 with zoom off. The raised rail alone reached a minimum of 342 and 23 square CSS pixels at .197, .411 and .578. Its stripes are easiest to read in the close-up.
- At the bishop’s two peeks and takeover, no hand from the other actor, prop or neighbour obscured the expression in any of the 126 close-ups with regular faces. The queen’s reaction and landing also cleared all 84 close-ups. Portraits cannot blink, so both actors also lift or turn the head on each peek.

A further [sweep](sweep.sh) covered 50 key poses in 384 casts with seeds 41 through 44. It flagged the felt cuff touching the brass tip on a straight capture at .596. I turned that wrist under the rail and repeated the sweep. The glove still reaches the tip. A separate 65-position pass checked the entire adjustment, from .552 through .616. The full live-camera counts above precede this wrist adjustment. The final felt gallery and movie include it.

The [gallery](review.mjs) checked the performers and prop against all four edges in 16 sheets of 12 frames. The smallest margin was 8.5% of the frame dimension. The [scored reels](scored.mjs) check the decoded sound against the first 70 milliseconds of each clap. The modern reel plays at the slow setting and the festival reel at normal speed.

## Rehearsal

Run from the project root. The [local Vite adapter](insert.mjs) uses the installed hooks when present. All eight scene tests and 22 companion tests passed. The strict TypeScript check and the Vite rerun of the scene tests also passed. Contact sheets, screenshots, probe logs and films stay in the ignored directories here.

```bash
d=work/ru-slate
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --test-concurrency=1 "$d/slate.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-entracte-royals/royals.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node "$d/probe.mjs" slate.test.ts
bash "$d/sweep.sh"
STYLE=festival MARKS="$(seq .552 .001 .616)" node --import tsx "$d/measure.ts"
bash "$d/evidence.sh"
FILM=1 MIX=1 bash "$d/gallery.sh"
```
