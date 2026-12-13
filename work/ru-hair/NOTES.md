# Hair in the human sets

In **Curtain Call**, take 42 at 47%, watch how Velvet leans forward while Sopra looks up. Both queens used to have the same six round locks, with each pair ending at the same height. Velvet now has a longer dark wave on the viewer’s right. Sopra’s copper wave hangs lower on the left. The lighter strand at each temple turns across the broad lock beneath it. Their eyes and mouths remain clear through the exchange.

The side view at 68% shows how the hair continues from above the ear down to the back of the collar. An inward fold gives the hair a shadowed underside. The same construction makes a shorter cut on Nell and Una. The modern queens still wear their hair up. The bun now winds toward a recessed center and the two halves of the tie meet behind it. On the bishops and kings, the beard breaks into small groups near the chin and moves with the jaw.

[The hair builder](../portraits/hair.ts) uses the existing part, sweep, curl and color for each actor. Broad locks place five of seven edges on the visible side. A triangular section catches a narrower highlight at the temple. The six locks together cost 912 triangles, the same as before. All hair shares the original skull mesh, lighting and cache.

## What the checks showed

- In a sample near the middle of each of the 24 locks on the four Medieval queens, the ratio of widest to narrowest horizontal span went from about 1.0–1.1 to 1.89–2.22. The check samples 12 directions in the local XZ plane.
- Both casts, both sets and all four pawn promotions produced 384 portraits. Each retained two meshes. The most detailed portraits used 6,820 triangles in Medieval and 6,972 in 21st century. Vertices near the eyes on the loose locks stayed at least 0.014 board squares beyond the outside eye corner in X.
- The headwear check tests loose lock vertices above eye height plus 0.078 squares against ellipses fitted inside the bands. The largest normalized radius was 0.946 rounded up. This is a clearance estimate for the roots. I also inspected the hats on the starting cast at 6° and 54°.
- In Chromium, the 22 enlarged scene captures and eight opening boards kept the same draw and triangle counts with both hair versions. The opening used 686 draws and 802,240 triangles for 21st century and 718 draws and 970,408 triangles for Medieval. The [visibility check](../critic-human/measure.mjs) found the same pupil, brow and badge counts from each seat at 1440 × 900 and 390 × 844.

At board scale the clearest differences are the swept silhouettes and the darker spaces between the larger curls. The phone view is too small for reliable strand detail. In an enlarged side view some angular edges are still visible near the temples. The curls follow the head as a single piece. The checks cover geometry and rendering counts, with no physical mobile GPU timing.

## Reproduction

Run from the project root. The first browser command loads only the previous hair from commit `4d89989` through a local Vite transform. The second uses the working tree. The script uses an ephemeral loopback port and writes images and counts to the ignored `screens/` directory. Omit the shot names to capture all 43 views for each run.

```sh
node work/ru-hair/check.mjs before queen side nell una bishop board phone
node work/ru-hair/check.mjs live queen side nell una bishop board phone
node --import tsx work/ru-hair/audit.ts
node --import tsx --test work/portraits/portrait.test.ts work/ru-materials/materials.test.ts work/ru-identity/identity.test.ts work/appearance/rig.test.ts work/ru-sleeves/sleeves.test.ts work/wardrobe/wardrobe.test.ts
```
