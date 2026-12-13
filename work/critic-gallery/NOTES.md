# How the cast reads

These grades reflect my judgment of realism, chess readability and physical comedy together. The reference views are the current game at 390 × 844, six close shots at 1440 × 900, the board in docs/board.webp, the scenes in docs/timecard.jpg and docs/three-pawns.jpg, and screenshots in work/ru-hair, ru-tailoring, ru-ebony, ru-quiet and ru-queue.

| Set | Grade | Diagnosis and next move |
|---|---|---|
| Ebony | A− | Clear hierarchy, turned bases, good horse profile, recessed bishop cut and warm edge light. A real chess set at rest. In action the popping eyes and ball joints are a deliberate jump into caricature. Preserve the quiet board and temporary transformations. If refining, give the white mitre cut a little more shadow in the overhead view. |
| Medieval | B− | The front rank and back rank separate well. Mitres, plumes and crowns do useful work. In close shots kettle helms can look like safari hats above identical smooth breastplates. Put a real rolled metal lip and a shadow under the brim, fit the gorget cleanly over the tabard, and give the shoulders overlapping plates. Keep the head free for reactions. |
| 21st century | C+ | The weakest human illusion. A shirt with a badge and a tie painted onto a tapered cylinder, a dark straight neck, and two separate rounded shoulders read as an articulated toy. From above the suit and headset of the bishop nearly disappear against the pawns. Give the headset a thick, contrasting arch and a distinctive cut, and the racer a clear dark visor edge. Preserve the chess glyphs. |
| Fantasy | B+ for comedy | Fastest read of gaze and pantomime. Its plastic gloss and large eyes belong to this deliberately comic set. Avoid carrying them across to the humans. |

## First experiments, in order

1. **Fit the bust.** Compare current office (`screens/a-office.png`) with D (`screens/d-office.png`) and current guard (`screens/a-guard.png`) with D (`screens/d-guard.png`). D scales the whole head and hat to 91%, lowers the pivot by up to .017 square, advances it .008, tapers and lightens the throat and lowers the sleeve cap. The hands stay in place. A smaller head alone reveals more neck and exaggerates the swivel. See C (`screens/c-queen.png`). Build sloped shoulders into the sleeve head and fit the collar around them. Preserve the role hierarchy, plinth diameter and gesture targets.
2. **Sculpt the costume.** In work/wardrobe/tailor.ts use the same surface for the torso and its overlays. A gently curved shirt front needs a raised placket, rolled collar, diagonal creases from armpit to waist and contact shadows under the tie. Cut off hidden trim. In the guard (`screens/a-guard.png`) red piping comes through the gorget. D (`screens/d-guard.png`) fixes that by ending the tabard early and deepening the plate, though brown straps still peek through. The bishop (`screens/a-bishop.png`) has a floating lapel in profile. The queen (`screens/a-queen.png`) has jagged sleeve trim and an earring clear of the ear. Fit the edges before adding more texture. Preserve the contrasting metallic and cloth highlights.
3. **Let the torso react.** Keep the precise gaze, brows, readable fingers and held reaction pauses. Offset one shoulder as a hand rises, turn the sternum slightly ahead of a reach and let the elbow trail. The neck and jacket currently stretch together even when the shoulders should take the action. Keep the deliberate jumps and hard comic landings on the base. In work/portraits couple a smile to the cheek and lower eyelid, soften the squared nose-to-cheek junction and vary the beard and hairline silhouette.
4. **Test as chess.** Hide the badges in a diagnostic render and try identifying all six roles in shuffled positions at phone size, then restore the badges. Check reversed seats, tilted photos, crowns and headset clearance, crossed arms, a compressed landing and an overhead reach. Keep photo prints legible as framed cameos with a deliberate front-facing reaction. A disc seen edge-on loses the whole expression.

## Reproducible local comparison

Run `node work/critic-gallery/audition.mjs d` from the repository root. A is the unmodified source. B and C widen the shoulders and raise the torso too far through the collar. D is my preferred starting point. These are in-memory Vite experiments, with no production changes. Each run captures the same six beats and two phone boards in screens/ and writes measurements in drafts/. The ray test samples the starting formation from White's seat. It tests geometric occlusion, not whether a person can identify an actor. The badge column counts perimeter sample points obscured by a nearer head, not the number of pieces.

| Variant | Head | Mean projected brow to chin | Eyes visible per set | Hidden badge samples, modern / medieval |
|---|---:|---:|---:|---:|
| A | 100% | 5.68 px | 64 | 8 / 10 |
| B | 91.5% | 5.19 px | 64 | 3 / 3 |
| C | 86% | 4.88 px | 64 | 0 / 0 |
| D | 91% | 5.16 px | 64 | 2 / 4 |

At five pixels, most of the facial acting depends on the close camera. D improves adult proportions while keeping the gaze visible in the six tested shots. Neither D nor the measurement proves production readiness. The comparisons do not cover animation continuity, every actor, photos on the altered heads or all board orientations.
