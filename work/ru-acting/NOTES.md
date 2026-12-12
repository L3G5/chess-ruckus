# Acting the anecdotes

Call `sketchPose(id, actor, line, t, side, seed)` for each figure on every frame. Both actors use the same scene ID, zero-based line index, progress from 0 to 1 within that line, and take seed. The first actor is 0. Pass +1 for the screen-left mark and −1 for the right, with bearing equal to that sign times π/2. Set reveal to 1, including while listening. The code turns the shoulders toward the house, tracks the other actor’s height and poses the gloves in each figure’s own coordinates.

Keep their marks at least 1.10 squares apart. The initial shots used a 2.9 by 2.15 aperture, pivot .72 above the board and .348 radians elevation. The sampler sends no displacement along the path. A tilt rocks the base up from the floor. Only jumps add appreciable height. Line seams agree exactly, so a replay can stop on the final reaction or seek backwards through a previous cue.

## Timing

The twenty common speaker gestures live in `gestures.ts` alongside six listening roles. Each of the 28 scenes has blocking for both actors in `scenes.ts`. The body can react during the previous line. The hands can stay occupied across several speaker changes. The last pair of expressions belongs to the story. The two pawns keep their small reach and smile, while the two kings have traded one sleepless night.

| ID | Line | Progress | Cue |
| --- | --- | --- | --- |
| just-asking | 0 | .14–.61 | Knight flies, pawn ducks. |
| quiet-hours | 2 | .17 / .40 / .62 | Three synchronized knocks, then a late one at 3.23. |
| lights-out | 2 | .46 | Transfer the tick. |
| anybody-home | 2 | .56 / .88 | Check, then a teaspoon. |
| moving-day | 2 | .14 / .64 | Crouch, lift. |
| pastry-case | 2 | .16–.60 | The demonstration gives the game away. |
| pas-de-deux | 1 / 4 | .20 / .43 / .68 | The retry ends with a catch at 4.86. |
| eye-test | 0 / 2 | .36–.81 / .27–.72 | Cover each eye in turn. |
| market-day | 3 / 4 | .06–.53 / .22 | Shake on it, then a crash offstage. |
| short-or-long | 2 | .10–.40 / .50–.88 | Two small hops. |

## Rehearsal

* `node --import tsx --test work/ru-acting/acting.test.ts` checks the endpoint of every turn in both orientations, deterministic seeking, mirror parity, range limits and several sight gags. Four tests pass.
* `FRAMES=55 node --import tsx work/ru-acting/clearance.ts 0 1 3 17 43` checks visible mesh vertices in all four sets. The first sweep flagged wardrobe lifting, pastry carrying and dance holds. I drew the inner hands closer to the body. [Second sweep](review.log) uses 140,000 paired frames, including repeated endpoints. The smallest horizontal gap between actors’ hands was .0297. A hand cleared the other head by at least .1337. Hands stayed at least .0679 above the board. The highest crown reached 1.672. A single actor’s own palms can cross in projection or in the bounding boxes logged as self hands, particularly while clapping or folding arms. This test covers the selected casts and seeds with no photo overlays.
* `node work/ru-acting/stills.mjs` draws the figures through the production Stage in Chromium. The four contact sheets per style show each of the 28 scenes. To zoom in on the end of the eye test, use `STYLES=festival FRAMES=2.1,2.52,2.8,4.2,5.5,6 node work/ru-acting/stills.mjs eye-test`. The probe bypasses game captions, timing and sound.
* Strict TypeScript checking passes. The additional optional unused-symbol flags pass on the acting sampler and tests. Applying those flags to the geometry probe imports two earlier unused bindings in the puppet and portrait implementations.
