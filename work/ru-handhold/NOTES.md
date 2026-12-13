# All aboard

The knight has one rule for travelling safely. The pawn obeys it all the way to the ground.

The conductor raises a finger and offers a bright red passenger handle. Both little hands close over the black grips. The first tug folds the conductor forward. The passenger swings up, the rivet comes free and the conductor inspects the scrap of leather left in his fist. The pawn looks down, lands with a thump and still has a perfect grip.

This takes the officious bungler from Scott Dikkers’ *How to Write Funny Characters* and the misplaced focus from *How to Write Funny*. Joe Randazzo’s discussion of short sketches in *Funny on Purpose* informed the staging. Show the rule with a single gesture, make the failure visible in silhouette and give each performer a different reaction. Save the wave and voluntary release for the queen’s ride.

## Cues

The knight calls «Держитесь за ручку!» (“Hang on to the handle!”) on approach. The pawn replies «А ручке за что?» (“What’s it hanging on to?”) as the broken ends separate. Let the clack interrupt the conductor. A small dry thump under the second line leaves room for the shrug.

| Action fraction | Slow clock fraction | Picture and suggested sound |
| --- | --- | --- |
| .065 | .041 | Spring up, conductor calls out |
| .236 | .156 | Finger up, little brass jingle |
| .337 | .240 | Both fists close, soft double tap |
| .365 | .269 | Weight comes on, knight dips |
| .425–.472 | .345–.431 | Sideways swing, leather creak |
| .512 | .530 | Clasp snaps, tiny pop just after |
| .570–.596 | .648–.685 | Pawn looks down, conductor checks strap |
| .675 | .771 | Passenger touches down at full size |
| .680–.749 | .776–.833 | Pawn and handle shrink together, knight lands |
| .820 | .884 | Free hand turns up in a shrug |

The fractions use the shared capture clock. The tests check a clean start and finish, exact destination at .749, hidden props by .975 and reduced motion. The props are driven by the current three palm transforms. Scrubbing or reversing the order of actor updates gives the same pose. In traffic the pawn springs up to board and swings closer to the square. On an open board the base swings back under the rider before the drop, including on the edge files.

## Local proof

From the repository root, run the following with the existing Node dependencies, local Chromium and FFmpeg.

```sh
d=work/ru-handhold
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d"/*.test.ts work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
node --import tsx "$d/measure.ts"
OPEN=1 node --import tsx "$d/measure.ts"
node --import tsx "$d/crowd.ts"
PHOTO=1 node --import tsx "$d/crowd.ts"
bash "$d/proof.sh"
```

The combined run passed 22 tests, including three for this act. The geometry probes use four sets, seeds 41–44, both camera sides, two headings and tilts, both colours, portrait fixtures and standard heads, open and crowded boards. The 256 casts have 123 sample calls each, with extra samples through the landing. The files in `.cache/mesh-*.json` give per-cast extremes in board squares.

* From .337 through .675 the worst offset of a grip centre from its intended palm point was .0014 square. The nearest finger triangle was within the grip radius throughout those samples. The upper strap also reached the knight’s fist from .21 through .63. These are surface proximity measurements.
* Between the catch and snap, the two ends agreed within .0001 square and strap length varied by at most .84%. At .570 the smallest measured opening was .4274 square.
* No sampled shared vertex cells between the two actors or with spectators, no portrait intrusion above .002 square and no actor vertex below the board. The additional seed 44 triangle depth check used a .007-square grid against nearby stationary pieces. No sampled penetration over .003 square.
* The vertex grid has cells 1/60 square wide. It also flags the knight’s wrist beside the leather and the shrinking passenger’s own head, fists and handle as they collapse into a few cells after .712. These tests can miss crossings between samples and do not establish continuous collision clearance.

The browser pass draws 36 phone sheets and eight desktop sheets through the local Theatre and Show renderers. The board cases play legal opening moves ending in Nxe5 or …Nxe4, crowded positions including a locally promoted knight, and edge captures Nxa7 and …Nxh2. Each live case checks the final square and captured actor removal. Portrait tests use generated smiley cards. At steep angles the bar can briefly cross the forehead in projection, especially during the catch on the crowded reversed board. The narrowest sampled frame margin was 1.92% of the corresponding dimension.

Six silent clips in `screens/` include both endpoints at a nominal 30 fps. Across those clips the largest projected grip offset was .16 CSS pixel and the smallest peak opening between the broken ends was 52.68 CSS pixels. These are local Chromium renders with software graphics and a device scale of one. They test framing and acting, leaving physical phone frame rates, real portraits and sound mixing unmeasured.

| Local clip | View |
| --- | --- |
| `final-court-phonemovie-42.mp4` | 340 × 201 phone theatre, one padding row for encoding |
| `final-festival-largemovie-41.mp4` | 390 × 614 enlarged phone |
| `final-modern-openingmovie-42.mp4` | 390 × 390 opening capture |
| `final-medieval-crowdblackreversephotomovie-44.mp4` | 390 × 390 reversed crowded board with portraits |
| `final-medieval-desktopmovie-43.mp4` | 632 × 326 desktop |
| `final-modern-desktopquickmovie-42.mp4` | 632 × 326 desktop with slow motion off |

The sheets use the `final-` prefix and action fractions in the corner. Enlarged desktop portrait sheets use `detailphoto`. Each browser log line ends with the number of measured grip samples, maximum grip error, maximum attached joint error, peak separation near the reaction and closest relative frame margin. All renders and probe data stay local and can be regenerated.
