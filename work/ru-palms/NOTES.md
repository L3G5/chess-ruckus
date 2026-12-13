# Hands for the two human sets

In *Brick & Julep*, take 42 at 75%, look at the light across Brick’s crossed hands. Four different knuckle heights interrupt it. Julep’s thumb grows from the same surface as her open palm. Their different reactions still read when both characters are still.

The clearest comparisons are in the local `screens/before/` and `screens/after/` folders. Compare `modern-rook.png` at 1440 × 900, `modern-390-rook.png` at 390 × 844, and `poses.png` for the front and back of every hand. In the opening views named by set, width and seat, the outlines and badge placement are the useful checks. Individual knuckles are hard to see at table size, especially on a phone.

## What changed

The original hand had a smooth oval over the thumb base, a seam across the backs of the fingers and small openings in the tips. The new mesh joins the wrist, palm and five digits. Each pair of fingers shares a web. The back rises over each knuckle and the palm dips between the thumb pad and outer edge. Light along the wrist and tips comes from the existing vertex colors. Nail highlights replace the separate nail pieces.

The first draft pinched the thumb when the hand closed. Adjusting the web and flattening the inside of bent fingers fixed triangles folding inward. The first kettlebell grip also made the knuckles look pointed. Smoothing that ridge and bringing the center of the palm closer to the bar gave a better grip.

The performance references came from Joe Randazzo’s discussion of specific physical mannerisms in *Funny on Purpose*, Scott Dikkers’s section on distinguishing similar roles in *How to Write Funny Characters*, and his treatment of physical comedy in *How to Write Funny*. I used the pause after the gesture as a test. Brick is still guarding his floor while Julep has one hand up to explain herself. The pawn’s pointing finger and the hand clutching the salt need to read together.

## Integration

[The wardrobe](../wardrobe/limbs.ts) now imports the sculpt from [fingers.ts](fingers.ts). The stance table, arm solver, pose selection, hand scale, geometry cache and skin material are unchanged.

~~~ts
import { fingers, type HandPose } from '../ru-palms/fingers'
~~~

## Checks

| Pose | Earlier triangles per hand | Revised |
| --- | ---: | ---: |
| Resting | 580 | 578 |
| Open | 824 | 674 |
| Point or rude | 932 | 710 |
| Fist | 944 | 722 |
| Handle | 1,040 | 770 |

Both hands passed the mesh and grip tests in all applicable poses. Each surface has a reverse edge for every directed triangle edge, finite attributes and consistent face directions. A ray along the kettlebell bar passes through the grip. Rays from the middle of the bar towards the palm and fingers reach skin within 0.018 to 0.027 squares. The wardrobe tests passed for fit and moving arm joints. The pawn weight probe reported no vertices inside mounted photos in its sampled megaphone and kettlebell scenes for either human set.

The browser comparison keeps the arm, costume and portrait sources listed in `trial.mjs` at revision `21e82d1a` on both sides. Vite changes the hand code in memory. The measurements isolate this sculpt from concurrent work on the eyes, hair and sleeves. All 556 hand transforms matched across 22 paired frames. The opening saves 128 triangles per set. A full redraw keeps the same draw count in each pair. The most recent live draw sometimes includes a different number of board frame strips, so the script records both counts.

The phone is a Chromium viewport. The existing rig still switches between discrete poses. A tight bend can show a small angular highlight in the thumb web. The ray and photo checks sample selected actions and do not establish collision clearance for every frame of every prop.

## Reproduce from the repository root

~~~sh
node work/ru-palms/capture.mjs before
node work/ru-palms/capture.mjs after
node work/ru-palms/compare.mjs
TMPDIR="$PWD/work/ru-palms/.cache" node --import tsx --test work/ru-palms/palms.test.ts work/wardrobe/wardrobe.test.ts
TMPDIR="$PWD/work/ru-palms/.cache" node --import tsx work/ru-pawn-weight/inspect.ts
~~~

The capture runs use a temporary loopback server and block outside requests. Screenshots and measurements stay under the ignored screens directory.
