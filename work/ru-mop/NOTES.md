# A late complaint from downstairs

13 December 2026, 01:43–02:03 UTC

The bishop asks what fell upstairs at three in the morning. The rook says it was the property values downstairs. On 1. g3 b6 2. Bg2 a6 3. Bxa8, the tip of the mop sometimes went straight through the knight at b8. The first 16 corner views reached a low of 22% visible mop area. The centre of the pole or base intersected a bystander in 168 sampled frames. The victim intersected it in 80.

- First trial. Turn the torso toward the audience and keep looking at the neighbour. The bishop sometimes hit the rook instead.
- Second trial. Assign the hand farther from the rook once, when the camera chooses a view. Match the relative stereo positions of the two wood sounds to that hand. Keep the two emphatic lifts at .321 and .480 as before. Both original left and right seeds use this grip on the live board. A free-standing library duet keeps its seeded direction.
- Third trial. At board scale the lower fringe could still brush a second pawn on the route to h1. Travel along the diagonal earlier and keep the handle tucked in while passing the back rank. Extend the hand just before the higher second knock. The back of the mop now clears the bishop's chin as well. `trial.ts` keeps the pose adjustments used in the early comparisons. Running them today will add to the new pose.

## Review

There are 3 captures, 2 seats, 4 sets and 6 real story seeds per condition. Pick the first qualifying seed of each original handedness and two at the ends of the lateral travel range. Each of the 576 trials samples 70 instants in the live camera movement. Cast segments both ways along the handle, base, edges, and hem against nearby meshes and the bishop's head. In these 40,320 samples, including the approach and departure, the checks found no intersections and no measurable gap between handle and palm. The rays are probes and cannot rule out all mesh contact.

The last column is the smallest ratio of visible to potential mop area for any shot, summed over six camera instants. A wide board inherently allows other people into the view.

| Zoom | Slow capture | Views | Minimum visible mop |
| --- | --- | ---: | ---: |
| On | On | 144 | 86% |
| Off | On | 144 | 54% |
| On | Off | 144 | 84% |
| Off | Off | 144 | 53% |

```sh
node --import tsx --test work/ru-mop/mop.test.ts
export SELECT=corner,dense-br,loose-br FULL=1 EXTRA=1 LONG=1 RANGES=normal,min,max
node work/ru-mop/check.mjs final-normal --guard
NO_ZOOM=1 node work/ru-mop/check.mjs final-wide --guard
NO_SLOW=1 node work/ru-mop/check.mjs final-rush --guard
NO_ZOOM=1 NO_SLOW=1 node work/ru-mop/check.mjs final-both --guard
QUIET=1 node work/ru-mop/summary.mjs final-normal final-wide final-rush final-both
```

For a closer look at Black's corner on a phone, run this separately.

```sh
IMAGES=1 TIMES=.34,.50,.56 SIZE=390,844 STYLES=medieval,modern SELECT=corner SIGNS=-1 SEATS=b EXTRA=1 node work/ru-mop/check.mjs stalls
```
