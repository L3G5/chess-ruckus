# The hand, the hat and the portrait

December 12, 2026 · 23:06–23:22 UTC

The [close-up review](../critic-appearance/REVIEW.md) caught several places where a still frame broke the illusion in motion. I checked the original physical comedy on a replay and a regular board. For the personal photo I used a crop of the cast artwork already in the game. No private uploads are part of the tests.

## A seat for a portrait

A photograph used to be a bright, one-sided disc with a ring. Seen from behind it was an empty hoop, and the original brows and eyes could be visible beside it. The [new mount](../../src/art/cameo.ts) has a convex print, circular UVs which preserve the crop, an opaque turned backing, two brass rims and a smaller shoulder embedded in the carving. Each actor owns its texture. Removing the portrait disposes of the material and map exactly once and restores the original expression. Cast members without portraits keep their original headwear.

The first mesh test found points inside the photograph for 17 of 24 combinations of role and costume. The most obvious was the medieval pawn’s helmet brim. I tilted the hats back with a portrait in place and fitted the depth to the costume. The ebony rook’s battlements needed a shallower tilt. With a larger tilt, 74 of 1,552 rays still hit the rook first. A full pass now measures the 64 original identities and all four possible promotions for each of the 32 pawns, in all four costumes. For 768 figures, 204,864 front rays pass the obstruction check. Another 74,496 reverse rays meet the opaque setting. The test checks against the visible head, excluding hands or props deliberately held in front of it.

## A duck and an overhand grip

Human torsos now take the squash and stretch. The base and skull stay in proportion while the shoulders compress and the head drops into the collar. Fantasy keeps its original timing and squash. There are 464 samples of the missed slap checking that the palm clears the other pawn’s head with both the left and right hands, at two angles, with and without photos. The badge remains full-sized in play. In the library a smaller enamel badge is set into the sloping edge of the plinth.

In «Перед выходом» the iron hung below the fingers. I added a curved grip with a channel for the handle. The prop is fitted to a point in the posed hand and the wrist turns over the handle. The pawn opens the hand to let it go on being taken. The [regression tests](rig.test.ts) follow the handle on five branches and check that the iron leaves the hand on the last one.

## Reproduce the checks

```sh
node --import tsx --test work/appearance/rig.test.ts
FULL=1 node --import tsx work/appearance/coverage.ts
ART_STUDY=work/appearance node work/critic-appearance/inspect.mjs detail photo photo-acts photo-game
node work/critic-library/clips.mjs --large --group=stories 42 7
```

The images go under `work/appearance/screens/` locally. The geometry sweep checks both desktop and phone. Two effects deliberately enter from beyond the picture edge. The tram strap descends from above in the smothered mate scene and a flying pail enters the enlarged phone view from the side in the knight’s postcard. Neither is part of the human rig.
