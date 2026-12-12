# Guest appearances and housewarmings

Attach `VariantProps.root` at `center(27)` and call `update(id,line,t,cast,poses,style)` after posing both figures. The marks sit at −.57 and +.57, both facing the audience. Times below are the zero-based dialogue line plus its local fraction.

The objects use the existing vertex-painted materials. The stage allocates each routine on its first visit. Rigid parts follow current poses. The cape is a small deformable mesh pinned to two independently moving costumes. The sampler rebuilds every fold from the time and the two pins, so a backwards seek lands on the same frame. `clear()` hides the current routine. `dispose()` releases the cached geometry while retaining shared materials.

## Playing the jokes

| Scene | What to watch |
| --- | --- |
| postcard-pawn | The cap starts on the cross. The king pulls both ear flaps down from 4.19 to 4.43. The pompom overshoots as the hands stop. |
| postcard-knight | A metal pail flies over the ducking horse. The rolled lip stays in sight as the top crosses the upper edge of the frame. It seats on the king at 4.39 and bounces back at 4.62. The wire handle swings independently. |
| postcard-bishop | Each picture belongs to a different column. During the explanation a diagonal line joins the crown, hen and egg. |
| postcard-again | The borrowed uniform looks like a striped collar until 4.13. The buckle appears and the patched trouser legs unfold under the jumping pawn. |
| house-king | A faceted tumbler balances on the crown. The bow sends water across the king's face at 4.44. His left glove catches the empty glass at 4.56. |
| house-rook | The sunflower follows three bows. Its high points are 3.235, 3.515 and 3.815. The droops land at 3.365, 3.665 and 3.983. |
| house-swap | The wide-eyed rabbit comes up first. A sleeping bear appears at 2.42. The king ends up cuddling the rabbit too. |
| house-across | Three tugs straighten the velvet. The hem stays trapped under the rook as its base tilts. Two snips at 5.31 and 5.53 leave the train intact. |
| house-long | Three brush strokes carry road dust to the king's nose. The sneeze at 2.63 deposits it on the rook at 2.84. The audience waits for the return volley. |
| house-standard | The king grows whiskers just before the meow. The right whiskers fold against his cheek when he nuzzles the rook. |

The waltz and the ear grab are pure mime.

## Reading and rehearsal

The sketch and editing chapters in *Funny on Purpose* informed the timing of the reveals. The trousers gave the game away in our first reading, so the folded fabric now conceals both legs and the buckle. *How to Write Funny Characters* informed the toys. The bear's stitched eyelids make the rook's tenderness visible before the last line. The short-form structure and callback sections of *How to Write Funny* informed the three increasingly emphatic sunsets.

Run from the repository root.

```sh
node_modules/.bin/tsc --project work/ru-variant-props/tsconfig.json
node --import tsx --test work/ru-variant-props/props.test.ts
STEPS=72 node --import tsx work/ru-variant-props/sweep.ts
STEPS=60 node --import tsx work/ru-variant-props/fit.ts
STEPS=300 node --import tsx work/ru-variant-props/headwear-check.ts
node work/ru-variant-props/stills.mjs
SEED=42 STYLES=festival,court FRAMES=3.18,3.235,3.365,3.515 node work/ru-variant-props/stills.mjs house-rook
node --import tsx work/ru-variant-props/marks.ts house-across 1 .35 2.32 4.13 5.31
node --import tsx work/ru-variant-props/profile.ts
```

The sweep checks the floor and projects each vertex through the 7.8-distance lens with .348 elevation. It reports large steps for fast motion such as the sneeze, spill and flying bucket. The side-view check samples head silhouettes at .015-unit intervals. It excludes the whiskers against their owner, the road dust sticking to faces and hats enclosing the head. A separate check puts the king's vertices into each hat's local frame to verify clearance against its interior profile during fitting and wear. These are sampled checks, supplemented by browser contact sheets for the four sets.
