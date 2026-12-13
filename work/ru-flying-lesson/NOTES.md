# Flying lesson · Урок полёта

Инструктор показывает, как делать бочку. Ученик повторяет. Ровно до половины. Стоит на шлеме и ждёт продолжения. Пока инструктор разглядывает у него на подошве новенькую подкову, раскрывается парашют. Наконец-то взлетел. Ногами вперёд.

The instructor makes a full barrel roll look easy. The pupil copies the first half, lands on their helmet and waits. A big, beautiful parachute finally opens. Someone clipped it to the horseshoe. Up goes the pupil, still upside down. The teacher lands and puts a hand to the forehead.

This is the second knight versus knight routine, `nxn-encore`. The [original punchlines](../encore-writing/index.ts) depend on a missed takeoff, standing on a chin and postponing the second half. The [four readings](../ru-entracte-pawns/pawns.ts) play with finding down, showing off new horseshoes, tossing a helmet and a video tutorial interrupted by an ad. Keep the pause between the landing and the open parachute. It lets the audience find the horseshoe or wait out the ad with the pupil. The existing English and Russian dialogue, speakers and title are unchanged.

I read the passages on directing for the camera in *Funny on Purpose*, mismatched characters in *How to Write Funny Characters* and physical exaggeration in *How to Write Funny*. They informed the choice of a vain expert who can show off but can't teach and a literal pupil who waits halfway through the demonstration.

## Cues

The second column uses the game's [slow-motion clock](../choreography/timing.ts). Both values are fractions of a capture.

| Action | Elapsed | Stage business |
| --- | --- | --- |
| .126 | .079 | The propeller starts. The wings unfold as the teacher banks. |
| .257 | .171 | An inverted pass. The pupil tries out a pair of imaginary wings. |
| .365 | .269 | The teacher levels off and looks back. |
| .404 | .315 | The pupil tucks both arms and starts to turn. |
| .500 | .500 | The helmet hits the tile. Stay on the bright horseshoe. |
| .544 | .602 | The folded chute shoots out of the wrong end. |
| .569 | .646 | The scalloped canopy opens with a snap. |
| .604 | .695 | The instructor recoils. The pupil swings under the taut lines. |
| .639 | .736 | The pupil begins to recede. |
| .739 | .825 | Pupil, shoe and parachute have cleared the landing square. |
| .749 | .833 | The instructor lands. |
| .843 | .900 | A hand to the forehead or temple. |

For a poster use .695 of the slow replay. At that instant both actors are full-sized and the viewer can trace the lines from the canopy to the sole. The plane reads best on the return bank just before .345 action time.

## Staging and revisions

- [The movement](index.ts) rotates both figures about their middles. It compensates for the base lift that the chess rig normally adds when a piece tilts. The pupil takes a higher hop among neighbors and makes a tiny hop on an empty board. A seeded choice of spin direction applies to both performers. The airflow, altitude and sway vary by seed. Neither performer depends on the previous frame.
- [The trainer](props.ts) has two rigid wing assemblies with crossed struts, a nose and a separate spinning propeller. At most four prop meshes are visible. Each wing grows from a socket beside the base. An early prototype grew straight through a framed picture. The revised upper wings have a wider central opening and the wrists travel behind the carved horse's side-mounted portrait.
- The shoe and the parachute share the same fastener in the pupil's local coordinates. The canopy has twelve scalloped gores. Each has a painted outer face and a darker lining. A narrow folded packet shoots up, blossoms, stretches under load and billows again. Counter-rotation leaves the canopy above the swinging pupil. Both meshes shrink with the same actor.
- [Live framing](framing.ts) applies only to this routine. In a first rehearsal of Nxg8 with 29 pieces on a 390 × 844 phone, the upper edge cut a wing by 13 pixels during the zoom and the canopy by 44 pixels on the wide board. The close-up now arrives before the roll, keeps both faces and the lines in view, then waits for the teacher's final reaction. On a wide board the game checks the projected height of both props and reserves room only where needed. Manual zoom stays in the player's hands.
- During an Nxf6+ rehearsal on a full board, a desktop caption grazed one wingtip as it unfolded. The wings now extend over .115–.194. They still reach full span before the inverted pass. The same view passed a new sweep every .002 from .112 to .232.

## Evidence

The [legal recapture](reply.ts) starts at the normal opening position. White takes a knight on d5, Black takes back with a knight and White's remaining knight takes again. Seed 41 on all moves except 47 on Black's recapture gives the toast, flying lesson and third performance in that order. The [six regression tests](flying-lesson.test.ts) check the three performances through undo and redo, both rotations, the airborne crossing, exact touchdown, monotonically vanishing pupil, propeller axle and canopy attachment, seeking and reversed draw order, single-actor photos, reduced motion and the scope of the framing change.

The [contact review](measure.ts) uses the [cast fixture](fixture.ts) with all four sets, both seats, two camera angles, the knights from both starting files, both colors and portraits on or off. It checks an open board and a synthetic crowd around the starting and landing squares. The grid samples vertex occupancy at 1/60 square and rescales near the exit. Portrait penetration is checked separately. Across 128 casts and 203 times per board, all 51,968 samples cleared the floor, portraits and adjacent pieces. The review permits the mounted props where they attach to the plinths and to one another. Vertex sampling cannot prove triangle clearance for every possible manual orbit.

The [live review](live.mjs) checks the actual caption rectangle and compares each prop with both actors and the rest of the board using the [depth masks](../critic-sight/masks.js). The standard pass covers 23 poses with all four sets, each seat, both camera options and portraits on and off. The closer sweep repeats the pass for the indicated set and adds samples every .003 during deployment and flight. The two seats use Russian and English respectively.

| Legal capture | Cast size | Viewport | Standard samples | Closer sweep | Smallest margin |
| --- | --- | --- | --- | --- | --- |
| White Nxg8 | 29 | 390 × 844 | 736 | 1,128 Modern | 9.3 px |
| Black Nxd5 | 31 | 390 × 844 | 736 | 1,128 Festival | 9.2 px |
| White Nxf6+ | 32 | 1280 × 840 | 736 | 1,128 Court | 24.2 px |

All 5,592 samples were free of crop and caption overlap. Each wing remained visible individually from .174 to .345. The open parachute covered at least 979 square CSS pixels on the phone between .569 and .649. The phone stills in `screens/live-dense-nn-festival-w-regular-phone-345.png` and `screens/live-dense-nn-festival-b-regular-phone-604.png` show the demonstration and the rescue from opposite seats. For a portrait example see `screens/live-reply-modern-b-portrait-phone-604.png`. The stand-in faces are drawn locally. Both phone games also checked that only the instructor remained on the target square after the move.

The [gallery review](review.mjs) made 16 sheets of 12 poses, including enlarged reverse views with synthetic photos. The smallest measured margin was 6.39% of the frame dimension. `screens/final-modern-detailmovie-43.mp4` and `screens/final-festival-desktopquickmovie-44.mp4` are silent 30 fps H.264 captures of slow and normal playback. All three installed imports passed through the rehearsal hook unchanged. The local sources passed strict TypeScript and all 23 scene, prop, dialogue and sound tests.

## Reproduction

Run at the repository root. The [Vite hook](insert.mjs) supplies rehearsal imports only while a link is missing. The release uses `flyingLesson` in [the encore map](../encore/index.ts), `flyingLessonProps` in [the prop map](../props/captures.ts) and the scoped framing functions in [Show](../../src/art/show.ts). Screens, movies, draft probes and caches remain local.

```sh
d=work/ru-flying-lesson
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/flying-lesson.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-pair-foley/score.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
node "$d/live.mjs"
GAME=reply PHOTO=1 node "$d/live.mjs"
GAME=toast DESKTOP=1 QUICK=1 node "$d/live.mjs"
GAME=reply STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs"
STYLE=modern DETAIL=1 QUICK=1 node "$d/live.mjs"
GAME=toast STYLE=court DESKTOP=1 DETAIL=1 QUICK=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```

Use `node "$d/report.mjs"` to group contact flags and `OPEN=1` to inspect open-board results. During rehearsal, `node "$d/probe.mjs" flying-lesson.test.ts` runs the tests with the virtual imports.
