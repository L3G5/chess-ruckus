# Medieval costume fitting

The shoulders climb from the sleeve sockets to a collar that dips in front and rises at the nape. Cloth, piping and plate use the same points wherever they meet. Each strip replaces part of the torso surface. The chest is fuller above the waist, with room under the arms for the cuffs to pass. The neck uses the shared neckline. Buttons, necklaces and braid follow the raised fabric between the sampled rows. All of the work stays in the existing torso mesh.

## What to look for

The pairs show the earlier torso on the left and the new cut on the right. Both use the head, neck, sleeve and light adjustments from gallery trial D. The studio holds those adjustments and the old headwear constant to isolate the clothes.

- On the pawns (`screens/pair-clip-guard.png`), the red piping and leather straps now end under the gold rim. The rolled upper edge casts a dark line on the lower plate. The rook (`screens/pair-clip-rook.png`) has a deeper plate and two gold edges. I lowered its outside corner after a wrist caught it in a long reach.
- The knight (`screens/pair-clip-knight.png`) has a fitted stand collar and braid fastened across the ribs. The bishop (`screens/pair-clip-bishop.png`) has back folds and a raised stole. In an early profile (`screens/two-side.png`) the cross swung out from the gown. It now hangs from the chain and tips inward at the foot.
- The queen (`screens/pair-clip-court.png`) has a gathered silk inset, a high gold-bound neckline and pearls following the yoke. The king (`screens/pair-clip-king.png`) has a velvet mantle with a thick ermine facing and a curved line of gold fastenings. The visible front extends to the waist.
- Compare White’s seat (`screens/pair-phone-w.png`) and Black’s seat (`screens/pair-phone-b.png`) at 390 × 844. The faces and badges remain clear. The fine folds become hard to see from here. Headwear, silhouette and plinth still carry most of the identification.

The studio comparison (`screens/final-compare.png`) alternates earlier and revised rows for each colour. The two builds (`screens/final-builds.png`), profile (`screens/final-side.png`), back (`screens/final-back.png`), unobstructed torso (`screens/final-open.png`), resting poses (`screens/final-posed.png`) and action sheet (`screens/final-act.png`) cover all six roles. The upper sleeves remain independent moving pieces. An outline is still visible where a sleeve turns against the body, especially on the queen’s puffed sleeves.

## Checks

| Measurement | Earlier | Revised |
| --- | ---: | ---: |
| Triangles in 32 starting torsos | 77,152 | 72,728 |
| Opening frame triangles with shadows | 970,408 | 961,560 |
| Opening draw calls | 718 | 718 |
| Visible eyes per seat | 64 | 64 |
| Obscured badge perimeter samples per seat | 4 | 4 |
| Hand and forearm intersections across the opening cast | 27,674 | 23,867 |

The seam test joins matching positions across colour changes and checks that the main garment has free edges only under the plinth and inside the neck. It covers 24 combinations of side, role and build. Isolated tests also exercise the shared geometry, garment shading, sleeve, eye and hand checks.

The contact probe compares the same limb transforms on both torsos. On all 32 opening actors it checks rest and 47 samples of each of 12 moves and 13 reactions, making 150,528 comparisons. It removed 3,807 crossings and added none. A second pass through all 24 build combinations, with different seeds, removed 5,250 crossings and added none in 112,896 comparisons. A hand resting against fabric can register a crossing. The probe omits props and motion between samples. The phone tests use a Chromium viewport and measure geometry, with no physical device timings.

## Reproduce

Run from the project root. The Vite plugin reads the earlier tailoring and related cast modules at commit `1861a69`, applies the shared gallery adjustments in memory and substitutes the new Medieval torso. The temporary server binds to loopback and disables the file watcher.

```sh
d=work/atelier-medieval
export TMPDIR="$PWD/$d/drafts"
mkdir -p "$TMPDIR"
node "$d/tests.mjs"
node_modules/.bin/tsc --target es2022 --module esnext --moduleResolution bundler --types vite/client,node --skipLibCheck --noEmit --strict "$d/index.ts" "$d/atelier.test.ts"
node "$d/motion.mjs" opening
node "$d/motion.mjs"
node "$d/show.mjs" original phone clips
node "$d/show.mjs" final compare guard open builds posed side back act phone clips
node "$d/compare.mjs"
```
