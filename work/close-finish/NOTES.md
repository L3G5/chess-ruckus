# The last gesture

A lens big enough for an open parachute made the final facepalm 28% of the viewer’s height. In the [move library](../../src/library/lens.ts) the winner now gets a gentle close-up, derived from the same rehearsal that frames the rest of the capture.

For every candidate start time, project the final height and width needed to contain each remaining pose. A later start can solve for an exit that takes more time than usual. Limit the amount of travel accordingly. Skip the move for small changes. The special pawn high five already has its own camera movement.

| At 92.5% elapsed time | Original | One fixed start | Adaptive start |
| --- | ---: | ---: | ---: |
| Average height, 360 captures | 52% | 59% | 61% |
| Flying lesson, four sets | 28% | 28% | 45% |
| Drawbridge limbo, four sets | 34% | 41% | 59% |

The [geometry sweep](../compare-replay/framing.mjs) found no projected bounds outside the frame in 27,216 poses. Each additional shape and take covered another 15,120 samples with no cropping, including the close-ups in [the gallery](../../docs/stunts.jpg). These checks use the default angle and zoom. A player can drag or zoom past the frame.

```sh
node --import tsx work/compare-replay/framing.mjs finish
FRAME_ASPECT=1.66 FRAME_SEED=43 node --import tsx work/compare-replay/framing.mjs late-phone
FRAME_ASPECT=2.85 FRAME_SEED=44 node --import tsx work/compare-replay/framing.mjs late-wide
FRAME_ASPECT=.72 FRAME_SEED=41 node --import tsx work/compare-replay/framing.mjs late-upright
```
