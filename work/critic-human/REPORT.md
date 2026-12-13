# How the human pieces read in play

**Raise the pawns’ gaze first.** From either seat, the nearest Medieval helmets hide almost everything that makes each pawn look different. At 1440 × 900, a near pawn has about 24 pixels of face width. Two more pixels above the cheeks make a visible difference. The second and third changes below matter most in the enlarged library.

## 1. Give the pawn room under the brim

Compare the same opening in `screens/reference/medieval-1440-w.png` and `screens/lift/medieval-1440-w.png`. The effect is particularly clear on the black pawns in the flipped board ending in `-b.png`. In 21st century the same slight lift reveals more of the lips and cheekbones. On a 390 × 844 viewport I can see more faces, though the individual expressions are still too small to read reliably. The silhouette and the badge carry the role there.

The game already adjusts gaze by distance from the player. A 32.4° cap on head tilt flattens that difference. The `lift` study in [transform.mjs](transform.mjs) lets a human pawn without a photo tilt up to 46.9° and eases in a further correction within that limit. Keep the other pieces as they are. The `tilt` trial on every role pushed the king's cross into the pawn's badge, covering about twice as much of its rim.

| Medieval, both seats combined | Existing | Pawn lift |
| --- | ---: | ---: |
| Near pawn brow marks visible at the 64° opening | 0 / 32 | 32 / 32 |
| All pawn brow marks visible at the 64° opening | 20 / 64 | 64 / 64 |
| Near pawn brow to chin at desktop width | 11.1 px | 13.0 px |
| Pawn pupil centers visible at 70° | 56 / 64 | 64 / 64 |
| Pawn pupil centers visible at 78° | 31 / 64 | 64 / 64 |
| Pawn pupil centers visible at 86° | 0 / 64 | 45 / 64 |
| Pawn brow marks after 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 at 64° | 19 / 64 | 64 / 64 |

At 64° all the initial pupil centers were already exposed. The lift restores the brow above the eye. I checked 48 points around each badge against the nearer head on the file. At the opening, the two Medieval views together went from 24 blocked rim samples to 22. The modern count stayed at 16. At 60° the Medieval count went from 227 to 229. After six legal moves the counts stayed the same across both sets and both seats. The method and the limits of these measurements are in [NOTES.md](NOTES.md).

## 2. Blend the eyelids into the cheek

In Brick & Julep, take 42 at 75%, a sharp brown shelf runs along the bottom of each eye. It follows both actors through expressions. Julep looks tired even when smiling. Compare `screens/reference/modern-rook.png` and `screens/eyes/modern-rook.png`. The eyelid study brings the cornea slightly back into the socket, lengthens the lower curve into the cheek and reduces the red under the lash. That helped Julep. A bright edge remains under Brick's eye. I would finish the blend between the lid and cheek and verify full blinks before adopting this version.

The underlying complexion already matches between faces and hands. Preserve the warm cheek color, age differences and iris contrast. In Curtain Call the long locks on the Medieval queens read as smooth tubes, with all the highlights at the same height. Flattening some strands and varying the angle of the ends would help the silhouette more than adding finer surface texture.

## 3. Shape the palm and fit the collar

Brick's folded hands have the same smooth backs as the cuffs beside them. The four parallel fingers meet a round slab at the same depth. On Julep the thumb pad sticks out as a separate oval. Move that pad into the palm surface, stagger the knuckles in depth and give the wrist tendon a little light. Keep the current contact points for objects in the hands.

In Two solemn vows, take 42 at 48%, the white bishop's neck ends in a horizontal ledge below the ear in both sets. Taper the top neck ring into the back of the head and darken the seam under the jaw. The modern blouse and suit sleeves also read as straight cylinders. An angled fold just above the cuff and at the compressed elbow would give the fabric weight. The Medieval shoulder plates, red plume and blue plume already separate the two sides clearly. The modern headphones and ties are worth keeping.

## Comparison and cost

Ebony has the most convincing weight at table distance. The specular highlight rolls around a simple turned shape and the recessed bishop cut survives at phone size. Fantasy has the clearest expressions at phone size. Its eyes occupy most of the head. Preserve the different purposes of the sets.

The opening captures kept the same draw calls and triangles before and after the pawn lift. Counts were 686 and 802,368 for 21st century, 718 and 970,536 for Medieval. With a 510 × 240 software buffer, the median redraw went from 175.75 to 178.50 ms for 21st century and 220.80 to 225.85 ms for Medieval. These timings overlap substantially. I alternated the two poses on one renderer and waited for a pixel readback after each draw. There were 12 measured renders per pose after warmup. I did not measure a physical GPU, mobile hardware, full moving shots or hand contacts in every animation. These are Vite-only trials. The game files remain unchanged.

## Reproduction

Run from the repository root. The historical comparisons use the source files from commit 4d89989. They require that revision in the local checkout. Use the label `live` to inspect the current game without any overrides. The loopback server shuts down after each run. Images and JSON summaries stay under the local ignored screens folder.

~~~sh
node work/critic-human/look.mjs reference board phone
node work/critic-human/look.mjs reference pawn robe rook hands knight bishop royal action
node work/critic-human/look.mjs eyes pawn robe rook hands bishop action
node work/critic-human/look.mjs reference board human
node work/critic-human/look.mjs tilt board human
node work/critic-human/look.mjs pawn board human
node work/critic-human/look.mjs lift board human
node work/critic-human/look.mjs lift phone human
node work/critic-human/look.mjs reference game
node work/critic-human/look.mjs lift game
node work/critic-human/stats.mjs reference tilt pawn lift
node work/critic-human/look.mjs liftperf perf
node work/critic-human/look.mjs live board human
node work/critic-human/look.mjs live rook robe pawn
~~~
