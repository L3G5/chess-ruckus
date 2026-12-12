# Props for the courtyard duets

The eight objects play the pawn's change of heart. It spends the opening making a perfect little snowball. One look up, and that very same snowball has to cover its whole face.

Before designing the objects I read the sketch and animation sections of *Funny on Purpose*, the discussions of childishness, clumsiness and physical characterization in *How to Write Funny Characters*, and the physical comedy section of *How to Write Funny*. The resulting choices were to make the familiar details specific, let the object betray what the character wants, and give the audience a held view of the reversal. All shapes here are authored as geometry. Their timing follows [the rehearsal sheet](../ru-street/BEATS.md) and [the actors](../ru-street-acting/index.ts).

| Scene | What moves |
| --- | --- |
| snowball | Two hand-packed balls have cold blue undersides. The little one flattens at .18 and .29. The big one clears the other pawn's forehead on the way up. |
| string | One deforming elastic joins both knitted cuffs around the back. The loose spans vibrate at .28, .50 and .66. |
| keeper | A white curved mask has cut-through eye sockets, dark edging, cheek vents and a strap. It snaps down at .40 and shudders with each invitation to try it. |
| pillow | Two gloves steer the lower seam of a striped pillow. When the seam breaks, the case folds, two quills settle on the head and the third comes back to the nose at .811. |
| marks | Five enamel strokes on the two faces of the same wooden paddle read as a 2 and a 5. The face turns through half a revolution and rattles to a stop. |
| bublik | A poppy-seed ring frames an eye. The first bite exposes the pale crumb of a crescent. The second bite pulls that crescent up to the lips. |
| drum | A lace-up parade drum stays down when the pawn jumps. The skin disappears inside the hoops and the gloves catch the widening rim. |
| puppet | The sock queen gives three orders. The pawn covers its own mouth, so the puppet gets out a fourth. Its little crown jumps with the sudden stop. |

## Placement

Attach `StreetProps.root` at world origin. After posing both figures, call `update(id, t, roles, poses, style, viewYaw, side)`. The first figure is always the prankster. Pass its hand sign, +1 for the pawn on the left and −1 for the pawn on the right. The other figure has the opposite sign. Use the same facing as the poses. The normalized clock runs from zero to one for the entire exchange.

`clear()` immediately hides the active routine. An unknown ID, mime, invalid time or endpoint also clears it. Each first visit creates only that scene's meshes. All placement and deformation derive from the current clock and joints so scrubbing can run backwards. `dispose()` releases owned geometry and retains the shared actor finishes.

The two grip changes for *Монокль* are in [royals.ts](../ru-street-acting/royals.ts). [restore-bublik.patch](restore-bublik.patch) records the original values. Early renders showed the bread floating below the eye on the human figures. I raised the grip and brought it closer to the face, then moved the two halves to the lips as separate bites.

## Rehearsal

Run from the repository root.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-street*/*.test.ts
node_modules/.bin/tsc --project work/ru-street-props/tsconfig.json
ANGLES=90,-90 PIVOT=.72 SPACING=1.13 STEPS=144 node --import tsx work/ru-street-props/sweep.ts
ANGLES=0,22.5,45,67.5,90,112.5,135,157.5,180,-45,-90,-135,-180 PIVOT=.72 STEPS=96 ELEV=.96 node --import tsx work/ru-street-props/sweep.ts
STYLE=festival POINTS=1 node --import tsx work/ru-street-props/fit.ts pillow .19 .385 .44 .58
TAG=library H=258 W=350 node work/ru-street-props/stills.mjs
TAG=board STYLES=festival,medieval ELEV=.96 SPACING=1 BEARING=1.178 HEIGHT=2.52 node work/ru-street-props/stills.mjs
```

The sweeps cover two casts and all four sets. They sampled 15,728 close-up frames and 68,224 board frames containing props. Lowest observed clearance was .011 board units. In the close-up, projected half-width stayed within 1.057 and projected half-height within .944 on the 7.8-distance lens. At most five prop meshes and 8,326 triangles were visible together. Distances to head centres help find shots to inspect, including intentional contact with a nose or a helmet. They cannot prove that every angle of every costume is clear.

The browser harness renders the game's actual Stage locally into contact sheets under `screens/`. Set `FRAMES=.28,.48,.565,.665` to choose specific times. The camera can orbit independently with `YAW`. Use a negative `BEARING` to put the prankster on the other side.
