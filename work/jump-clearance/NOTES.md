
# Above the back rank

[Four phone frames](../../docs/airborne.jpg) show the king and knight staying in play and two larger library previews. The [library camera](../high-arc/REVIEW.md) can travel with a single actor. In a game, the near edge of the board stays put.

The [Chromium test](../critic-special-table/headroom.mjs) reaches nine moves through legal openings, including a swap and two cases where one castling partner stays put. Each run samples 29 instants and repeats with a fixed board. On a 390 × 844 screen, the top of the Ebony knight arriving on g1 came 28.6 CSS pixels above the canvas and now has 2.6 pixels of clearance. All 108 combinations of move, set and layout had at least 1.9 pixels to spare.

[Additional projections](measure.mjs) use both seats. The castles use legal trials. The other motions stress chosen squares independent of their openings. The test samples vertices from the actual game models. A first attempt returned the camera too early for the knight after promotion. Another used the same allowance for the small board and clipped the horses in the Festival set. We tried the different angles, both seeds, with and without a substitute portrait. The default wide view passed 2,880 combinations at 95 instants each. An additional 720 close-ups passed at 69 instants. Manual zoom takes priority over framing. These measurements cover the top edge and do not guarantee a clear line of sight past another tall piece.

```sh
node --import tsx --test work/jump-clearance/*.test.ts
node work/critic-special-table/headroom.mjs --source
FRAMES=96 node --import tsx work/jump-clearance/measure.mjs
FRAMES=96 PHOTO=1 node --import tsx work/jump-clearance/measure.mjs
FRAMES=96 MINI=1 node --import tsx work/jump-clearance/measure.mjs
FRAMES=96 PHOTO=1 MINI=1 node --import tsx work/jump-clearance/measure.mjs
ZOOM=1 node --import tsx work/jump-clearance/measure.mjs
node work/high-arc/check.mjs stills
node work/jump-clearance/proof.mjs
```
