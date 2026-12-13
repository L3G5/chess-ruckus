# Last orders

The keeper shuts the gate. The tipsy knight rides it for a turn. The knight jumps off and the keeper keeps spinning.

## Performance notes

- *Funny on purpose*, timing, staging for camera and short physical sketches. Let the striped bar hit its stop before the knight arrives. Use the short side view to show the entire action with the sound off.
- *How to Write Funny Characters*, casting and returning to a character's usual manner. The keeper takes closing time very seriously. The knight would happily go round again.
- *How to Write Funny*, the Madcap chapter. Let the biggest prop and the silliest action tell the same joke. The keeper has supplied the ride himself.

## First pass

Use a brass mast held in the near hand, a double-sided no-entry disc at the hinge and a striped rail with a saddle under the knight's base. Swing the loaded rail from left to right in an arc towards the camera. Both actors use the same contact point. Keep the beam above a crown even on the loaded downstroke. Release the knight, let the gate snap back up and allow the keeper to finish one whole turn. Hold his reaction at full size.

## Final timing

The two actors use the same gate angle and spring travel. The rook grips the post in its near fist. The galloping knight clears the raised beam, spots the pad, plants on it and squashes both bodies. The knight raises both hands to the audience during the ride. The unburdened bouncer spins another 330 degrees, catches himself on the rim of his base and gets a final bewildered look at the camera. The rider raises one finger for another go.

| Action time | Picture | Sound suggestion |
| --- | --- | --- |
| .279 | Gate hits horizontal | A short latch click |
| .390 | Knight lands on the outer pad | One wooden thud |
| .412 to .545 | Knight rides the barrier | Ratchet accelerating into a carousel tune |
| .545 | Knight springs off | Release the spring |
| .644 | Keeper stops turning | A last clacking tooth |
| .649 to .749 | Keeper shrinks out | Leave the reaction room |
| .749 | Knight lands on the square | Normal knight landing |
| .817 | One finger goes up | Let the dialogue carry this |

Dialogue suggestions for the keeper followed by the knight. The main script and score are separate from this scene.

| Русский | English |
| --- | --- |
| Бар закрыт! / А карусель до скольких? | The bar’s closed! / What time does the carousel close? |
| Последний заказ! / Ещё кружок! | Last orders! / One more round! |
| Мы уже закрываемся! / Тогда высадите у дома. | We’re closing up! / Drop me at my door, then. |

## Rehearsal log

1. The original knight stayed over an empty glove. The first carousel pass filled the frame almost to the top at the apex. The waving glove crowded a neighboring hat during the landing. The knight now follows a lower parabola, banks on a much smaller support radius during the turn and tucks its arms as it comes home.
2. The first retraction made the rail collapse like a telescope. The revised gate springs upright as it spins away. An extra quarter turn brings the bouncer back to face the audience. The spring had to fold sooner to clear the knight on its return.
3. The carved horse wears the photo on its cheek. Its raised gloves now swing wide of that frame. The other figures leave space in front of the chest for their prints. The actual grip needs a separate stretch correction for the two human casts.
4. On a 390 pixel crowded board, one of the carved knight's trailing fingertips ran out of frame by about a tenth of a pixel. Tucking that elbow in the turn kept the entire glove visible in the repeat pass.

## Repeatable checks

Run these commands at the repository root. The scripts write renders under the ignored screens directory, logs and measurements under .cache, and Vite's build cache under vite-probe. The browser routes are local to the loopback server.

- `node --import tsx --test --experimental-test-isolation=none work/ru-last-orders/*.test.ts work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts` passed all 22 tests at review time. The new tests cover mirrored hands, a seek during the ride, the actual rendered pad, reduced motion, the exit and the jump over the middle rank.
- `node --import tsx work/ru-last-orders/measure.ts` ran 32 combinations of camera direction, tilt, cast and mock portraits per set. There are 122 sampled positions per combination. The nearest point of the round pad stayed within .0021 square of the base, including the bank. Horizontal drift rounded to zero at four decimal places. The probes found no portrait interference deeper than .002 square, no significant contacts with the surrounding eight figures and no collisions between the two actors in this sweep.
- `bash work/ru-last-orders/proof.sh` rendered 32 sheets in Chromium. The phone run covers the normal and enlarged theatre, mirrored view, both colors, promoted actors, mock portraits, crowded Nxe5 and Nxe4, corner Nxa8 and Nxh1. The larger desktop run samples the standard theatre. Each live run verifies the final board squares. The smallest sampled frame margin for the knight and gate was 3.5% of the frame. See modern phone (`screens/final-modern-phone-42.png`), reverse Ebony (`screens/final-court-reverse-43.png`), enlarged Medieval (`screens/final-medieval-large-44.png`) and crowded Festival (`screens/final-festival-crowdpromoted-41.png`).

## Limits

The checks use rendered vertices, the supporting plane of the base and spatial bins. Small incursions can occur between samples. The grip, cuff and wrist share space by design. The hand poses can brush their own figure as the keeper unfolds his arms and again when he is tiny. The sampled margins cover the knight and gate on the default cameras. A steep live angle can put the knight in front of the spinning keeper for part of the turn. The phone and desktop captures use Chromium software rendering. No physical handset, network play or audio output was involved.
