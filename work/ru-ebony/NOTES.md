# Light inside the Ebony crown and mitre

In the [phone review](../critic-fidelity/REPORT.md), the pale queen's crown
and bishop's cut almost disappeared against maple. A close-up also showed a
sliver of wood sticking out of the bishop's notch.

## Carving

The two inclined walls now end where each meets the turned profile. The
shorter side closes at one point. The longer side continues into the finial.
I widened the slot from 0.038 to 0.044 square across each horizontal slice
and deepened the shadow near the bottom of the white bishop's cut. The dark
bishop keeps its original cut color.

The queen's backing now sits below the hollow. I turned the dome with 18
sides and shaded the inner wall and the foot of the dome. The outer ivory,
metalwork and nine points keep their original finishes. A first trial with
an even brown inner wall looked stained up close. A sloping floor lost
some of the dark queen's window reflections. The final flat floor and
graduated shadow worked for both finishes.

The sculptor bakes these light levels into the ordinary vertex colors when
creating a mesh. The optional data stays out of the renderer.

## What changed on screen

I compared 48 pairs of opening views in Chromium using the game's WebGL
scene. Each viewport shows both seats in Classic and Chess960 starts 0,
393, 289, 435, 959, 834 and 958. Those starts put the queen on every file.
All 48 white queens and 96 white bishops gained local contrast.

| Viewport and pixel ratio | White queen | White bishop | Black queen | Black bishop |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 at 1× | 14.19 → 26.15 | 14.47 → 19.63 | 20.61 → 22.67 | 13.12 → 13.35 |
| 390 × 844 at 2× | 9.86 → 16.40 | 10.42 → 12.78 | 12.63 → 14.28 | 7.72 → 7.75 |
| 1366 × 768 at 1× | 9.77 → 16.33 | 10.13 → 12.53 | 12.72 → 14.26 | 7.54 → 7.58 |

[The probe](detail.mjs) records each original frame, then renders an unlit
mask to identify pixels fully covered by wood on a piece's head. It excludes
brass and the surrounding board. The table gives the mean absolute difference
in luma between adjacent pixels within each head, averaged across heads.
Luma uses Rec. 709 weights on a 0–255 scale. Compare within a row, since pixel
spacing affects the readings. These are image measurements. I did not test
recognition rates with players or measure frame times on physical phones.

The six Classic views used 220 draw calls each. The renderer counted 395,344
triangles per view, down from 396,496. In each view the 10 × 10 pixel samples
at the heads of the other 26 pieces matched the originals exactly.

[Five tests](carving.test.ts) check both finishes, including the nine crown
points, open slot, shared cut edges, nonzero face area, normals, and untouched
colors on adjacent shapes. Each wooden bishop head now has 1,652 triangles,
down from 1,796. Each queen head still has 1,472.

[The touch test](play.mjs) played 1. d4 d5 2. Bf4 c6 3. Qd3 on the phone
and desktop at normal speed. It repeated the sequence with two crops from
the game's own rivals artwork and checked that the photos reached f4 and d3.
It paused take 42 of Polish the halo, Hot Off the Press, Curtain call and
Nesting dolls with and without photos. The opening comparisons used reduced
motion.

## Reproduction

Run from the repository root. The original comparison uses the two art
sources from commit `dd086243` in a temporary Vite server. The working tree
stays in place.

```sh
d=work/ru-ebony
node --import tsx --test "$d/carving.test.ts" > "$d/mesh.log"
for version in original current
do
  node "$d/inspect.mjs" "$version" sweep profiles dpr > "$d/$version-boards.log"
  node "$d/inspect.mjs" "$version" draw dpr > "$d/$version-draw.log"
  node "$d/inspect.mjs" "$version" play > "$d/$version-play.log"
done
node "$d/summary.mjs" "$d/original-boards.log" "$d/current-boards.log" \
  "$d/original-draw.log" "$d/current-draw.log" > "$d/summary.log"
```

Local screenshots are under `screens/original/` and `screens/current/`.
Compare `390x1-board-518-w.png`, `1366x1-detail-2-0.34.png` for the
bishop's tip and `1366x1-detail-3-0.png` for the crown. For example,
`390x1-photos-q2.png` shows the photo and the crown together.
