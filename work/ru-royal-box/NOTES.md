# Maximum occupancy · R×Q

«В ложе одно место.»
«Сажайте величество. Я постою.»

“Just one seat in the royal box.”
“My Majesty can sit. I’ll stand.”

The queen makes room for a guest, offers the only seat to empty air and turns away. The seat springs up. A brass crown appears underneath. One look from the queen and the usher rushes to sit Her Majesty down again. He even gives the empty chair a bow.

The six exchanges in [the balcony book](../ru-balcony/balcony.ts) cover a full theatre, the king’s sentence, a very small throne and a seat on the board. The same usher handles them all.

## Direction

I read Joe Randazzo on posing and character design in the animation chapter of *Funny on Purpose*. The turn away and the indignant return have to read even with a still photo for a face. Scott Dikkers’s Royal in *How to Write Funny Characters* gave the queen a privilege she takes completely for granted. In the misplaced focus section of *How to Write Funny*, the character's concern with one little detail suggested the usher's last act of courtesy. He holds a seat down for someone who weighs nothing.

I used [the crowded Rxg8 rehearsal](../critic-final-pairs/REPORT.md) to place the upholstery above the front row of pawns. The first sweep in the small gallery (`screens/a-modern-phone-42.png`) crossed the queen's chest too soon. Her hand now travels below the portrait and opens above the chair arm. The rook takes the corner of the cushion to leave space for an invisible passenger. The late finger wag belongs to the queen.

## Timing

| Action time | Business |
| --- | --- |
| .203–.278 | The usher pulls the spring seat down to its stop. |
| .363 | He holds up one finger. |
| .493 | The queen presents the empty seat. |
| .565 | The cushion snaps up. Its underside shows a brass crown. |
| .591–.633 | The queen insists. The usher pushes the cushion down again. |
| .655–.752 | The queen finally flounces out. |
| .691 | The usher bows with his hand still on the velvet. |
| .746 | A second, quicker glimpse of the crown. |
| .783–.795 | The chair clears and the rook lands. |

The chair uses six rigid meshes and 12,700 triangles. The back is a bowed mesh with four button depressions, diagonal creases and soft edge highlights. The bentwood shell and brass frame use the board’s finishes. The walnut underside and the crest turn with the upholstered cushion around its axle. Its angle, stop and rebound also give the usher his wrist target. The arm compensates for the torso tilt, changes in height and differences in the four costumes.

## Checks

Run from the repository root. Each browser pass uses a local Vite server with file watching disabled and one active renderer.

```sh
d=work/ru-royal-box
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/royal-box.test.ts" work/choreography/choreography.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/proof.sh"
node "$d/live.mjs"
```

The three scene tests and sixteen shared tests passed, along with the focused TypeScript check. The scene tests cover the crown’s orientation, contact through both sweeps, reversed draw order, retirement, landing, rewind and reduced motion.

The gallery and game checks used Chromium software WebGL with 390 × 844 and 1280 × 840 viewports. Both kingside captures follow legal moves from the initial position. The separate Rxe5 checks use composed positions. The 32 final sheets sample 344 frames. The pair and chair stayed at least 9.9% inside the frame. All 16 board runs checked the captured queen’s removal and the rook’s destination. In the live app the four Russian caption checks kept both actors and chair clear of the bubble. The lowest visible fraction of the chair in these four runs was 90.5%. The wide board gives less detail than the close-up.

The photos are synthetic. Phone sizes were emulated. The two movie previews are silent.

The geometry sweep samples 183 poses for each of 128 combinations of costume, performer, camera side, distance and photo use. Seven neighbours surround the destination. Across 23,424 samples the largest measured gap between the fist and cushion was .0029 square. The fingers overlap the rounded lip by up to .0277 square as they pull. No other contact crossed the probe thresholds of three shared cells or .002 square of portrait intrusion. The sweep bins visible vertices into cells 1/60 square wide, checks portrait clearance separately and measures the intentional fist contact against the rounded cushion. The method can register near misses or miss intersections between samples.

## Watch

* Medieval close-up (`screens/final-medieval-detailmovie-41.mp4`) and quick modern take (`screens/final-modern-desktopquickmovie-44.mp4`)
* Phone sequence (`screens/final-modern-phone-41.png`) and reversed portrait view (`screens/final-festival-crowdblackreversephoto-43.png`)
* The spring lets go in Rxg8 (`screens/live-court-w-phone-565.png`) and the usher makes amends (`screens/live-modern-b-phone-633.png`)
