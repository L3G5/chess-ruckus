# Boundary dispute · R×R

Two building inspectors meet. One stands extra tall for the measurement. The other balances a long brass spirit level across their battlements. The taller one takes a little off. The inspector holds up one finger.

| Speaker | Русский | English |
| --- | --- | --- |
| Departing rook | Сколько снять? | How much off the top? |
| Inspector | Чуточку. Этаж. | Just a trim. One floor. |

Down comes a whole storey. Both lean in to watch the air bubble go the wrong way. The shorter tower obediently ducks again and disappears. The inspector catches the level, takes the square and shows us the same finger.

The starting point was [the ninth scene in the cast review](../critic-full-cast/REPORT.md). The [opening exchange](../ru-radio-six/radio.ts) and [sound cues](../ru-pair-foley/index.ts) live with the radio and sound teams.

## Direction

I read passages from the three local comedy books before writing the duet. The improv chapter of Joe Randazzo's *Funny on Purpose* suggests establishing status early. The taller rook starts proud enough to volunteer for the inspection. Scott Dikkers's Bureaucrat in *How to Write Funny Characters* suggested letting the inspector keep count even after the other building has disappeared. The sections on physical comedy and misplaced focus in *How to Write Funny* gave the two rooks something quite serious to worry about while a storey collapses. Both check the bubble.

## Timing

| Action time | Picture |
| --- | --- |
| .139 | The inspector tosses the level with the hand nearest the camera. |
| .275 | Brass touches both crowns. Both brace and blink. |
| .373 | The first tiny adjustment. One finger goes up. |
| .5 | The tall rook retracts a storey with both hands thrown out. |
| .556 | The bubble reaches the other end. Both lean in for a closer look. |
| .646 | The second duck is underway. The departing rook starts to shrink. |
| .663 | The rook finishes the second duck. |
| .69 | The inspector catches the level. |
| .724, .742 | The level disappears, followed by the departing rook. |
| .795 | The inspector reaches the destination and repeats the one-finger order. |

## Rehearsals

- In the first pass (`screens/rough-modern-phone-41.png`) the inspector's hand brought the level across his eyes. Moving the throw to the side and balancing the short end on the knuckles keeps the face visible for the request.
- The high angle of `screens/fourth-modern-long-41.png` exposed a double image on the vial. The final prop has one white bubble, a green far wall and a transparent outer lens. The marks around the glass are rings so the bubble can travel through them.
- The broad Festival crenellations could reach beyond the ends of the bar. The longer Festival level now clears the brim on the way up and flies a little lower to leave room at the top of the frame. The short end also clears a spectator directly behind the departure square.
- The two crowns vary with head pitch, hats, portraits and camera angle. The solver clips the visible head triangles to the strip beneath the brass sole, finds the upper tangent shared by the two profiles and rests the level there. The flight, catch and sweep of the bubble use action time. The prop can be sampled in either drawing order on a rewind.

## Checks

Run from the repository root. The review uses Chromium software WebGL with a local Vite server and blocks external requests. All output stays in this room.

```sh
d=work/ru-level
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/level.test.ts" work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
DISTANCE=7 node --import tsx "$d/measure.ts"
bash "$d/proof.sh"
DESKTOP=1 node "$d/review.mjs" modern,detailmovie,42,final festival,desktopmovie,41,final
```

The focused TypeScript check and all 26 tests passed. The four scene tests cover the two adjustments, retirement, landing, bubble travel, grip, mirrored seats, deterministic seeking and reduced motion. A triangle test independent of the solver checks both crowns against the sole at eleven points in each of sixteen casts.

The geometry sweep sampled 147 times across 160 combinations of cast, direction, viewing angle, portraits and travel, for 23,520 poses. It found no collisions above the probe threshold between performers, bystanders, the tool and portrait rims. The largest measured grip gap during the checks was .0019 square. The swept vertex probe can miss intersections between samples. It also reports larger apparent gaps at an edge where a triangle spans the narrow sole. The triangle tests check those contacts separately. The fingers intentionally meet the level at the grip.

The 38 final sheets cover 580 frames. The theatre used 340 × 201 and 632 × 326 canvases, plus enlarged views at 390 × 614 and 640 × 514. The live board used 390 × 390 and 716 × 716. Both rooks and the level stayed at least 4.8% inside the sampled frame edges. All 20 live runs checked the final square and removal of the captured rook. The two MP4 previews are silent. The checks used synthetic portraits and browser emulation. Physical phones, remote games and spoken delivery were outside this pass.

| Shot | Local evidence |
| --- | --- |
| Modern and Festival in motion | `screens/final-modern-detailmovie-42.mp4`, `screens/final-festival-desktopmovie-41.mp4` |
| Close view and portraits | `screens/final-modern-detail-42.png`, `screens/final-festival-detailphoto-43.png` |
| Crowded centre | `screens/final-modern-crowd-41.png`, `screens/desktop-medieval-crowdblackreverse-41.png` |
| From the starting position, 1.a4 b5 2.axb5 a5 3.Rxa5 Rxa5 | `screens/desktop-court-opening-43.png`, `screens/final-modern-openingreversephotoquick-44.png` |
| Full file and corner | `screens/desktop-festival-long-41.png`, `screens/final-medieval-corner-43.png` |
