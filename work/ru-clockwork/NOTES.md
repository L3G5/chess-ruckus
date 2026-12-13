# Wind-up sermon · Заводная проповедь

Пешка пытается остановить проповедь. Чуть повернёт ключ — у слона тут же палец вверх, ещё одно «напоследок». Завела. Слон взлетает. Пусто. Тишина. А колокольчики ещё летят. Сели на пешку. Та открывает рот и сама поднимает палец.

One more thing, says the bishop, raising a finger. The pawn spots a winding key, gives it a turn and buys another hour. The preacher spirals up into the heavens and the pawn breathes a sigh of relief. Then the bells fall on the pawn. Up goes that same finger.

The [first exchanges](../encore-writing/index.ts) play on the extra hour, the speed of the speech and repeated conclusions. The [Russian and English readings](../ru-entracte-pawns/pawns.ts) give us two chimes, a voice from above, the pearly gates and an airborne hotspot. Every line and speaker remains in place. The alarm and the repeated gesture carry the joke with captions and sound off.

## Blocking

I used three ideas from the books when blocking this scene.

- *Funny on Purpose* suggested looking at the silhouette of each pose. Give the bishop a specific lecturing finger.
- *How to Write Funny Characters* suggested giving the audience a reason to care. We have all tried to get out of a long speech.
- *How to Write Funny* suggested keeping the escalation to the same idea. When the speaker finally leaves, the listener has caught the speech.

Two things to watch during rehearsal were the silhouette of the key on a 390-pixel screen and the mounting peg clearing the mitre before the alarm crossed the diagonal.

## Action clock

The [capture clock](../choreography/timing.ts) slows near contact. The .407 gallery poster shows the end of the second half-turn.

| Action | Elapsed in slow motion | Stage business |
| --- | --- | --- |
| .213 | .139 | The pawn catches the crank. The bishop raises one finger. |
| .327 | .231 | First click, fist at the bottom. The bishop compresses. |
| .462 | .410 | Second click, fist back on top. The speech is still going. |
| .514 | .535 | The pawl lets go. The higher bell sounds. |
| .545 | .604 | The bishop unscrews himself from the square. |
| .594 | .682 | The bells pass overhead. The pawn takes a breath. |
| .675 | .771 | The bells land on the pawn. The lower bell sounds. |
| .733 | .821 | The bishop has left. The alarm is still ringing. |
| .795 | .867 | The pawn lands on the bishop's square. |
| .853 | .907 | One finger goes up. The pawn looks smug or horrified. |

## Rehearsal

The original performance put a slim key along the line between the two pieces. In the side view, the player sees its edge. The new [winding key](brass.ts) has two broad raised rims, an offset ivory handle and a ruby in the hub. I angled the hub towards the audience and tipped it up for the view from above. Both half-turns end in a small recoil. The [pawn's wrist](index.ts) follows the pin through the whole arc. Undoing the stretch of each costume keeps the handle in the fist through the crouch.

The [alarm](props.ts) is a single assembly with two cups and a hammer. It rides the tip of the mitre, flies over and lands on the other hat. Each sample reads both head matrices afresh. Attaching the assembly to the pawn lets it keep ringing once the bishop disappears. The very same meshes take the return leg and survive a rewind.

The early, steeper version of the key swept through the sleeve of the pawn winding it. The final angle gives the forearm room on both half-turns. A human bishop tucks his free hand across his chest to clear the spindle. The round Festival head needs a high mount for its tilted portrait. The carved pawn's mount sits behind its tall photo frame. The first launch also left only about one percent of a frame above the Festival mitre. I lowered the top of the flight.

At a high camera angle the alarm's mounting peg brushed the mitre on the way out. A short kick now lifts it free. In the open version the bishop waits for the spinning knob to pass his wrist before spreading his arms. When a portrait is fitted, the pawn glances at the audience at the bottom of the stroke. Its face turns back before the rising sleeve can obscure the frame.

## Verification

- The [five regression tests](clockwork.test.ts) measure the actual fist and pin through two half-turns. They check the hammer against each moving rim, the same bracket passing between hats, both reactions, a portrait on either performer, the timing of the capture and the order of the actors. They repeat a frame after the first take, reduced motion and a rewind. Strict TypeScript passed, as did 17 tests including shared props and encore dialogue.
- The [gallery](review.mjs) rendered 16 sheets of 12 frames each. The smallest sampled image margin was 10.08% on the sheets. The silent 30 fps H.264 clips in `clips/` cover Modern in slow motion and Festival at normal speed. The smallest margin in either film was 9.30%. Look for the turn, release and last word in `screens/final-festival-phone-43.png` at .462, .571 and .853. The other ending is in `screens/final-festival-desktop-44.png`.
- [The geometry probe](measure.ts) runs on a [diagonal surrounded by twelve neighbours](fixture.ts) and on an open board. Both passed. Each board had 128 casts sampled at 244 action times, for 62,464 poses in total. The probe compares occupied cells on a 1/60-square vertex grid and checks portrait depth separately. Intentional contacts include the peg against each hat, a fist on the handle, the spindle entering the bishop's base, the human bishop's joined palms at rest and the hammer striking its bells. This is a finite sample of vertices. It cannot guarantee clearance between every pair of triangles or at arbitrary manual camera angles.
- The [live review](live.mjs) played legal moves on a 390 × 844 phone and 1280 × 840 desktop. White played bxc3 among 32 pieces and Black played dxc6 among 31 on the phone. White played fxg5 among 17 pieces on desktop. Each sweep used both seats, both zoom settings, portraits on and off, Russian and English captions, and all four sets. Across 2,208 samples there was no cropping or caption overlap. Both bells were individually visible in all 2,816 phone measurements from .213 to .887. Each retained at least 106 square CSS pixels. The key stayed visible in all 640 phone measurements during the cranking interval, with at least 110 square CSS pixels. The phone stills in `screens/live-front-row-court-w-portrait-phone-327.png`, `screens/live-spanish-reply-festival-b-regular-phone-462.png` and `screens/live-spanish-reply-festival-b-regular-phone-594.png` show the glance, the crank and the flight.

## Reproduction

Run from the repository root. The original [Vite rehearsal](insert.mjs) lets the gallery and [probe](probe.mjs) exercise new code before the registration edits. The installed sources connect `clockwork` at `encores.p.b`, `clockworkProps` at `pb` in the encore prop map, and the near hand at `pb` in the encore branch of `StageProps`. The rehearsal hook left all three installed files unchanged. All screenshots, films, caches and intermediate drafts stay local.

```sh
d=work/ru-clockwork
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/clockwork.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
OPEN=1 node "$d/report.mjs"
FILM=1 bash "$d/gallery.sh"
GAME=front-row PHOTO=1 node "$d/live.mjs"
GAME=spanish-reply node "$d/live.mjs"
GAME=dense-pb DESKTOP=1 QUICK=1 node "$d/live.mjs"
```
