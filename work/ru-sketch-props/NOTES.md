# На большой сцене

The pair already carry a story in their faces. My first pass through the acting scores was a search for empty space between two gloves, for an absent sound that could be seen, and for stubborn little objects that could answer back. Keep the audience’s eye on the speakers. Hold back the important object if its name is the last joke.

## Table read

* Office hours. A file and two very official thumps. The clerk changes jobs by passing the file to the other hand.
* Quiet hours. A cast-iron radiator, first knocked in time and then one beat late, like an enormous xylophone. Let the conductor’s finger do the rest.
* Summer guest. The same glass at first excuse and last contented sigh. Lose a little water.
* Lights out. The red button on a double-faced clock hands over the ticking. Let the dials tell the story as well as the kings.
* Anybody home. A dark little kitchen window, a glimpse of a cup, then a teaspoon betrays the invisible king.
* For rent. A brass key held to one side as its owner suggests another way in.
* Lower bunk. A suitcase with a red luggage tag and a rolled blanket. Preserve the height joke for the actors.
* Curtain call. Test one tossed rose per bow. Keep them downstage so we still see the applause.
* Performance review. Does a small lunchbox strengthen the exit?
* Moving day. The wardrobe has a drawer and very definite opinions on who is doing the work.
* After dinner. A well-tied rubbish bag with one incorrigible banana peel.
* The leak. Two perfectly aimed drops and matching sprays. Get the height right for each costume.
* Pastry case. No cake until the last line. Then two stories high and crowned with two tiny pawns.
* Count to a hundred. Little pawns queue at a fence. Nobody jumps.
* Anonymous. A newspaper the bishop can hide behind. How anonymous is a single pawn?
* Kitchen duty. A floor mop and two freshly polished patches, every other tile.
* Monument. A sketchbook and a very busy pencil. Test a miniature statue between them only once the king points.
* Screen test. A film slate that closes as the queen falls asleep.
* Eye test. A freestanding eye chart and the doctor’s glasses, adapted to all four costumes.
* Cleanup day. Count four handles before the transfer. Fan the blades apart as the knight sinks.
* Market day. Let the greenhouse stay off camera. Would a tomato coming home to roost add a second laugh?
* Knitting. Busy needles and a scrap of wool. Wait to show the size of the cover.

Keep the line jumper, the oath, the dancers, the fork, the two pawns and the short haircut in mime unless the dress rehearsal shows a clear need. A barber’s comb up front would give the haircut away.

## Production assumptions

The camera looks from +Z. Both figures stand at x ±.57 within one scene, with the first actor on screen left. Every cue uses a zero-based line number plus the fractional progress through that line. No speech timing or caption text is needed. No props move the figures or write to a pose. Surfaces and palette come from the figures and the earlier interludes.

## The catalogue

The first column of times gives the start of the appearance. A value of 0 means that the object is there in the first frame. The still column gives a suggested time for a catalogue image. Times are line number plus progress, starting at line zero. Use `atLine(sequence, time)` for the transport clock. A dash marks one of the six scenes played without props.

| Scene | First | Still | Visual business |
| --- | --- | --- | --- |
| just-asking | — | .36 | The knight sails above the ducking pawn. |
| office-hours | .025 | 2.46 | The second stamp lands. Both seals face the audience at 4.82. |
| solemn-oath | — | 1.52 | Hand over heart, other hand high. |
| quiet-hours | 1.768 | 2.31 | The conductor anticipates the next strike. The last rib shakes at 3.24. |
| summer-guest | .91 | 1.47 | A sip from the enamel mug, cradled again at 3.91. |
| lights-out | 0 | 2.46 | Red buttons, a green pilot and the running hands swap sides. |
| anybody-home | 0 | 2.88 | An airborne royal teacup. |
| to-let | .84 | 1.44 | The key swings from the offered hand. |
| lower-bunk | 0 | .63 | The queen points down to her old suitcase. |
| curtain-call | .297 | 2.86 | Three roses down and a queen on her feet. |
| pay-talk | 1.076 | 1.56 | The lunchbox is on its way out. |
| moving-day | 0 | 2.64 | Both actors lift. The drawer slides out at 3.35. |
| after-dinner | 0 | 2.54 | The bag hops towards the king, banana peel and all. |
| roof-leak | 0 | .57 | The pail is in place. The first drop misses it at .723. |
| pastry-case | 4.083 | 2.4 | Keep the cake for the last line. For a photo with the cake use 4.9. |
| pas-de-deux | — | 1.72 | The knight sails the wrong way. |
| counting-pawns | 1.077 | 2.36 | Three little heads shake in quick succession. |
| anonymous | .343 | 1.48 | The newspaper displays a redacted portrait. |
| fork | — | .5 | The knight points both ways. |
| kitchen-duty | 0 | .58 | A sparkle on one clean patch as the mop reaches the other. |
| monument | .742 | 1.47 | The pencil touches the page. The finished bronze arrives at 4.319. |
| screen-test | .056 | .43 | A raised clapper. The second take closes at 3.877. |
| farewell | — | 3.93 | The two pawns reach out. |
| eye-test | 0 | 1.37 | One eye covered. Both are covered at 2.88. |
| work-party | 2.015 | 1.43 | The boast. Use 2.4 for the airborne bundle of four shovels. |
| market-day | 4.182 | 3.24 | The handshake. Use 4.85 for the tomato before the seller sends it back. |
| short-or-long | — | 2.69 | The second hop. |
| knitting | 0 | .55 | Crossed needles. Use 4.92 for the full width of the cloth. |

## Playing a scene

Attach `new SketchProps().root` as a sibling of the figures and keep the instance. After posing both figures, call `update(id,line,t,cast,poses,style)`. The sampler updates world matrices, uses both roots to recover the board height under a jumping actor and caches the geometry for each visited sketch. Call `clear()` for another kind of performance, and `dispose()` with the stage. The stage owns the shared materials. The only prop that rewrites vertices is the checked cloth. Its hanging edge unfolds between the players’ hands while the yarn ball rolls to the wing.

A shot 2.90 wide by 2.15 high at a distance of 7.8, elevation .348 and center .72 above the board worked for all four sets. The actors are already posed when entering this sampler. The kitchen window at screen left had the greatest projected horizontal reach, 1.367 from the center. The greatest absolute vertical reach was .979 during the leak. These figures describe the objects at the stated lens, with two representative casts and no photo overlays. Keep captions outside the visible board action.

## Dress rehearsal

* `node --import tsx work/ru-sketch-props/marks.ts` records the world positions of gloves and head bounds at individual lines. The wardrobe pivots at the rook’s hand and the cake tray has extra handles for the horses’ long noses. The king gets two eye paddles so that every set can cover both eyes even when the carved king’s fingers fall short.
* `node work/ru-sketch-props/stills.mjs` builds local contact sheets in Chromium with the production stage. For a close look try `STYLES=festival,court FRAMES=2.16,2.34,2.61,3.54 node work/ru-sketch-props/stills.mjs moving-day,work-party`. The probe exercises the figures and props separately from the game interface. The first rehearsals exposed a tipping wardrobe, a high cake and an unsteady yarn ball. The final models use a narrower case, a deeper tray and concentric windings. The mop drops to the floor once the bishop lets go.
* `STEPS=144 node --import tsx work/ru-sketch-props/sweep.ts` sampled 89,096 frames with visible objects, using all four styles at seeds 42 and 43. Every prop vertex stayed above the floor. The maximum number of visible prop meshes was ten, during the splash. The most detailed assembly was the eye test at 8,472 triangles. The script flags high speeds as well as abrupt jumps. The key moves with the outstretched glove, and the rose and drop are in flight. The near-head mark on the doctor is the pair of spectacles.
* `STEPS=48 node --import tsx work/ru-sketch-props/fit.ts` scans the side silhouettes of the heads and nearby objects on a .015 grid. Excluding the deliberate contacts at the optician’s and the leak, the only flagged shot was the mug at the pawn’s lips. The comparison uses outer silhouettes and selected frames. It cannot guarantee all mesh clearances.
* `node --import tsx work/ru-sketch-props/gestures.ts` seeks to either side of 533 glove changes in human casts. The thumb position used to leap as a palm opened. Keeping the grip just ahead of the wrist in torso coordinates reduced the largest measured step from .04867 to under .000001 squares.
* `node --import tsx --test work/ru-sketch-props/props.test.ts` checks all scene selections and line seams, the clock transfer, handoffs, delayed reveals, the unfolding cloth, a raised board and geometry disposal. All five tests pass, including alongside the previous acting, capture and prop tests. Strict TypeScript checking also passes.
