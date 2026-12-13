# Смотри, куда показываешь

I used the sections on directing attention in *Funny on Purpose*, the small differences between similar characters in *How to Write Funny Characters*, and the surprise that comes from a physical reaction in *How to Write Funny*. A specific look gives the audience a reason to watch a small prop. The weightlifter glances down the line of his arms and settles on the little bell just before it pulls him over.

## On the board

The [human art review](../critic-human/REPORT.md) found the front helmet brim hid the eyebrows on every near pawn in the Medieval opening. Keep the same camera and tilt just the human pawns as the view steepens. At the 64° opening both seats together exposed all 64 sampled pawn brow marks and all 64 pupil centers. The six-move rehearsal gave the same result. Local photo mounts and the player keep their earlier head angles.

## In close-up

The acting code can set a direction in the actor's face from −1 to +1. Positive X is right as seen head-on. Positive Y looks up. Where the scene gives no explicit direction, derive the glance from the existing head turn and pose toward a scene partner. The dead zone and half-millimetre steps in model space leave the feature mesh alone when an actor breathes. The eyes follow the megaphone, bow, lift door, weights and flying cork. Brick and Julep can exchange looks before looking back to the audience.

Both eye patches run from nose to ear. The horizontal displacement flips sign in the second patch so the irises move together. The lower lid eases back into the cheek. The first upward looks hid the center of the iris under the upper lid on many smiling or angry faces. Let the upper lid follow the cornea and bring both lids together on the same line in a blink. Keep the deliberate squint in a kiss.

The [ray check](sweep.ts) exercises 64 actors in two eras, nine expressions and nine directions for both eyes, 20,736 rays in all. No center fell behind the skin or under a lid in open-eyed poses. Blink, session reset, the photo mask, mirrored movement and the two speaker positions have [separate tests](gaze.test.ts). The close shots show the change best. On a phone board a single iris may be narrower than a pixel.

```sh
node --import tsx --test work/ru-eyeline/gaze.test.ts
node --import tsx work/ru-eyeline/sweep.ts
node work/critic-human/look.mjs live board human
node work/critic-human/look.mjs live game
node work/critic-human/look.mjs live rook pawn robe royal
node work/critic-human/stats.mjs live
```

The before-and-after comparison scripts in the critic folder can also run the earlier version using the source history. The game itself only uses the current local materials.
