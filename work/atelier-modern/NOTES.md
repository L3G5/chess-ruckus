# Modern costume fitting

Each torso starts at the same plinth and ends at the usual neck. The upper chest follows the sleeve pivots into a sloping shoulder. The lower half narrows around the ribs. Two diagonal pressure folds run into the waist on a clerk's shirt. I tried separate geometry for those folds. The fourth fitting (`screens/fourth/office.png`) shows why I moved them into the surface and vertex colours of the shirt.

The cut follows the triangles of that surface. Each point on a lapel, collar leaf or piece of trim finds the height of the cloth underneath by interpolation. Raised edges turn back towards the garment to close the gap in profile. The reporter's pass hangs from its clip. The photo and name bars use six printed rectangles on the two-colour holder. All these parts share the existing torso mesh, material and animation.

## Visual review

The pairs below use the same head, neckline, sleeve cap and shadow changes as gallery experiment D. The earlier torso appears on the left and the new one on the right. The comparison isolates the costumes. It predates changes to acting and headwear elsewhere.

- Office (`screens/before-final/office.png`) shows how a lifted hand passes the card and how the shirt bunches below the arm. The tie has a tapered knot and a broad curved blade.
- Bishops (`screens/before-final/bishop.png`) shows the new side of the lapel and the four buttons on the placket. The king (`screens/before-final/king.png`) wears a pocket square behind a welt.
- Rook and knight (`screens/before-final/rook.png`) shows the radio lead, jacket zip and relaxed collars. The coloured band across the rider's back also reads in the toast (`screens/before-final/knight.png`).
- Queens (`screens/before-final/queen.png`) shows the brooch, gathered fan and fitted waist. The separate upper-arm cap can still show a jagged join. Sleeve and headwear work belongs to the other parts of the costume.
- White's seat (`screens/before-final/phone-w.png`) and Black's seat (`screens/before-final/phone-b.png`) show both lineups at 390 × 844. The cuts make the largest difference in close shots. On the small board I still rely on the headwear, gestures, colours and medallions.

The studio also includes a profile (`screens/final/profile.png`), both palettes (`screens/final/front.png`), the smaller (`screens/final/slim.png`) and larger (`screens/final/broad.png`) builds and a moving pose sheet (`screens/final/sweep.png`). Shirts (`screens/final/shirt.png`) and uniforms (`screens/final/stage.png`) omit the heads and arms to reveal fittings usually hidden during play. Photo preview (`screens/final/photo.png`) uses the local rivals artwork.

## Checks

| Measure | Earlier torso | Revised torso |
| --- | ---: | ---: |
| Triangles in the opening 32 torsos | 57,480 | 56,364 |
| Rendered triangles in the starting position, including shadows | 802,240 | 800,008 |
| Opening draw calls | 686 | 686 |
| Visible eyes in each seat | 64 | 64 |
| Obscured badge perimeter samples per seat | 2 | 2 |
| Forearm or hand surface intersections | 26,358 | 20,145 |

The contact test uses the same poses for both costumes. It compares hand and forearm triangle intersections with the torso on all 32 opening actors, at rest and at 47 points in each of 12 moves and 13 reactions. Of the 150,528 checks, 6,213 lost a crossing and none gained one. Existing contacts include poses where the hands rest against the costume. The test does not cover props, arbitrary combinations of motions or continuous collisions between samples. The eye and badge counts come from the gallery's ray probe. These are geometry checks. The captures use a local Chromium viewport and do not measure physical phone performance.

## Reproduce

From the project root, run the following commands. The fitting room reads the old torso from Git blob `e6e85bd0c3f70657c1ef90f879ddbca7400e897e` and applies the costume changes in memory. Each renderer uses a temporary local port and a cache in this folder. The optional `live` label skips all substitutions.

```sh
D=work/atelier-modern
export TMPDIR="$PWD/$D/drafts"
node "$D/rehearse.mjs"
node --import tsx --test "$D"/drafts/trial/work/*/*.test.ts
node_modules/.bin/tsc --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --types node,vite/client --strict "$D/index.ts" "$D/modern.test.ts"
STEPS=48 node --import tsx "$D/contact.mjs"
for label in before final
do
  node "$D/render.mjs" "$label" front angle profile back over clear reverse side shirt stage slim broad sweep bow all
done
node "$D/compare.mjs" before,final office bishop rook queen king knight back phone-w phone-b
```
