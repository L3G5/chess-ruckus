# Реквизиторская

The first table read for this stage used the supplied material on physical comedy, dialogue and revision. I then read both the Russian interlude pitches and the detailed action cues, and looked at the prior prop assemblies and their rehearsal reports. The existing stage creates the props after it knows where the actor’s fingers really are. That lets one concertina play for a wooden knight, a cartoon horse, and two human casts.

## First build

1. Give the oversized hat a loose pair of earflaps. A sliding brim should extinguish the last glimpse of the eyes.
2. Send the bristles down to the floor during the sweep. A tiny fly has translucent-looking pale wings to contrast with the bishop’s enormous borrowed ears.
3. A striped squash travels from one grip to another. A second, different squash should be ready before the recipient disappears.
4. The flying pan needs a small pancake with a clear edge. Keep the butter visible through the flip, even if the little plate is waiting in entirely the wrong place.
5. Match the spoon clicks, birch branches, tea and concertina to the individual hand poses. The last chord should have enough air in the bellows to read at board scale.
6. Rehearse headwear, broom and pan on all four sets before completing the other roles. A plume and a blocky carved mane require different clearances.

The diagnostic `node --import tsx work/ru-props/heads.ts` measures representative head geometry in local coordinates, before the final pose or any photo overlays.

## The finished act

The stage chooses `interludeProps` via the mover and captured role codes. A held item follows one actor. A shared assembly waits for both actors, allowing either draw order. Every animated detail is calculated from this frame, including which way a falling pancake faces and how many coats the pawn has received. The audience can scrub or replay the clip. The queue (`pp`) and the antenna (`kb`) use only the actors' hands.

| Mover | Business in order of captured pawn, knight, bishop, rook and queen |
| --- | --- |
| Pawn | Mime, slipping hat, fly, twig broom, two different squash. |
| Knight | Pan and pancake with a hopeful plate, wooden spoons, birch leaves, spoon in a tea glass, concertina. |
| Bishop | Split husk, mushroom and basket, two tins and a tautening cord, long mop, radio dial. |
| Rook | Shoe cover, horseshoe nail, traffic wand, retracting tape, sleeping baby. |
| Queen | Token and three coats, carousel pole, prompter's hood, ticking clock, painted nesting doll. |
| King | Pillow, pigeon with beating wings, mime, leafy root, three mattresses and a pea. |

The first rehearsal showed a reversal of the squash stem at the handoff and an awkward angle on the traffic wand. I compensated for opposite grips and moved the tip clear of the bishop. The broom got wider bristles. The lid of the doll descends later to make room for the crown. The departing pawn loses the pillow by .694. The clock now faces the audience while the rook turns beneath it. A continuous yaw offset fixed a jump as the actor crossed a half turn.

## Checks

* `node --import tsx --test work/ru-props/props.test.ts` exercises five prop tests, including the half turn. All pass alongside the existing prop, acting and capture tests, 18 in total. Strict TypeScript also passes.
* `SAMPLES=200 ANGLES=90,-90,45,-45,135,-135,0,180 node --import tsx work/ru-props/sweep.ts` covered 211,968 frames with visible props in four sets at seeds 42 and 43. No prop vertices went below the board. The clock's largest measured step fell from .392 to .035 squares. The diagnostic prints maxima as negative values in the top and step columns. Head distances flag vertices near head origins for review. They do not test every surface intersection. Headwear, a closing doll and a rooted crown all intentionally touch the actor.
* `WIDTH=178 SEED=42 node work/ru-props/stills.mjs` draws contact sheets for the four sets in Chromium. To inspect a single handoff use `STYLES=festival BEARING=45 TILT=40 TIMES=.32,.385,.439,.487,.544,.639 node work/ru-props/stills.mjs pq`. These checks exercise the prop and actor geometry independently of the final game UI and its captions.

## Camera guide

`FRAMES=96 node --import tsx work/ru-props/framing.ts` samples 23,280 broadside shots with costumes and props. Center is above the board. Height is the aperture at a camera distance of 7.8 with a tilt of .348 radians. Add pad to the horizontal gap between actor origins to get a suggested shot width. Height includes .14 and pad includes .11 squares of margin. The peak column names the costume, seed and normalized time of the highest projected point. These measurements assume representative casts, no custom photos, two-square diagonal travel for bishops and three squares for rooks and queens.

```text
id  center  height  pad    peak and time
pp   0.41    1.54   1.29   court 43 0.281
pn   0.82    2.35   1.72   festival 43 0.333
pb   0.92    2.33   1.41   festival 43 0.594
pr   0.64    1.94   1.36   festival 43 0.323
pq   0.60    1.96   1.62   festival 43 0.281
np   1.33    3.42   1.82   medieval 43 0.313
nn   1.27    3.38   2.03   festival 43 0.385
nb   1.40    3.61   2.11   festival 43 0.406
nr   1.28    3.41   1.38   festival 43 0.323
nq   1.29    3.42   2.00   festival 43 0.323
bp   0.65    2.04   1.29   court 43 0.542
bn   0.88    2.24   1.55   festival 43 0.490
bb   0.70    2.10   1.82   festival 43 0.229
br   0.84    2.24   1.56   festival 43 0.479
bq   0.64    2.10   1.38   festival 42 0.281
rp   0.50    1.75   1.62   court 42 0.479
rn   0.83    2.22   1.81   court 43 0.542
rb   0.58    1.78   1.24   festival 43 0.406
rr   0.70    2.07   1.40   medieval 43 0.552
rq   0.77    2.18   1.58   court 43 0.552
qp   0.63    1.86   1.74   festival 42 0.292
qn   0.72    2.04   1.78   court 42 0.500
qb   0.75    2.08   1.73   festival 43 0.708
qr   0.76    2.02   1.52   festival 43 0.344
qq   0.92    2.24   1.35   festival 42 0.458
kp   0.94    2.46   1.98   court 43 0.531
kn   0.94    2.71   1.86   medieval 43 0.365
kb   0.74    1.93   1.73   festival 43 0.250
kr   1.12    2.90   2.06   medieval 43 0.531
kq   1.00    2.77   1.57   festival 43 0.500
```
