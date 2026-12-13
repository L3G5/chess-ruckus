# The front row

Someone has asked the person in front to duck. Six people hear six different requests.

* The pawn gives up the view, then can't resist looking back.
* The knight stifles a laugh. One little buck escapes.
* The bishop bows just far enough to overhear.
* The rook clears the aisle in two neat, separate movements.
* The queen yields the floor and keeps the crown level.
* The king hides first, checks whether anyone saw, then resumes command.

The sketch and camera chapters of *Funny on Purpose* suggested playing the reaction quietly and leaving the principals their moment. The royal and everyperson examples in *How to Write Funny Characters* informed the different reactions to the same inconvenience. The sections on subtext and physical comedy in *How to Write Funny* suggested letting the reaction give away the spectator's private motive.

## Playback

Choose one idle foreground piece when it materially blocks the capture. Keep the same piece and side throughout the shot. Positive side moves to screen right. Use the same normalized action time as the two performers. Leave bearing and reveal at zero. The bystander has no path, hand cue, dialogue, prop or sound.

```ts
const pose = spectatorPose(model.piece.role, style, t, side, model.seed ^ spec.seed, model.restYaw)
return { pose, at: center(square) }
```

Each head clears sideways by 0.25 of the action, holds through 0.62 and returns to rest by 0.90. Horizontal base coordinates stay fixed. Vertical lift keeps the tilted rim in contact with the board. The Ebony carving tilts as one rigid object. The human rig lowers the shoulders and chest. Fantasy uses a small uniform reduction in size to keep the cartoon silhouette compact and the photo circular.

On Fantasy, skip the following pairs if an idle neighbor is one file or rank away. These are conservative bounds for any board rotation.

| Foreground piece | Neighbors to avoid |
| --- | --- |
| Knight | Knight, rook, queen |
| Rook, queen, king | Knight |

## Rehearsal

Run from the project root. The review script starts a temporary local Vite server on port 5589, launches one headless Chromium instance, and keeps its preview page in memory. Images go to the ignored `screens/` directory. Pose sheets compare the roles side by side. Capture sheets compare one stationary spectator on the left with the same spectator leaning aside on the right. The photo test uses an existing local cast thumbnail.

```sh
node node_modules/typescript/bin/tsc -p work/ru-spectators/tsconfig.json
node --import tsx --test work/ru-spectators/spectators.test.ts
SHEETS=poses,capture,measure node work/ru-spectators/review.mjs
SHEETS=visibility node work/ru-spectators/review.mjs
FULL=1 SHEETS=scan node work/ru-spectators/review.mjs
```

The full geometry check sampled 34,560 poses per set across 64 actors, both sides, five camera and gaze combinations, six idle samples, rest, twenty points in the gesture, and both with and without photos. It bounds horizontal reach using the visible mesh vertices in 48 directions. Fantasy also checks triangle intersections with horizontal slices every 0.05 square. Sampled floor clearance stayed between 0 and 0.008 square. The bounds compare one spectator with an idle neighbor. They do not cover every possible moving performer, prop or camera.

| Set | Sideways head travel in squares | Projected drop at the top in squares |
| --- | --- | --- |
| Ebony | 0.146–0.165 | 0.028–0.189 |
| Medieval | 0.153–0.164 | 0.060–0.277 |
| 21st century | 0.153–0.164 | 0.048–0.277 |
| Fantasy | 0.155–0.194 | 0.053–0.176 |

A second check counted visible pixels of the captured pawn's head from the live model, isolating the spectator's contribution. It used a spectator one square closer to the viewer, rook, queen and king capture tracks, action times 0.36, 0.46 and 0.52, elevation 0.60 radians, and yaw offsets of ±0.055, ±0.14 and ±0.25 radians. Of 1,296 sampled shots, 573 initially lost over two percent of the head to the foreground piece. All 573 gained over two percentage points when the piece leaned aside. No sampled shot lost over two percentage points.

The local timing pass measured less than 0.05 ms on average to sample and apply a single spectator pose on each set. This measures CPU pose work only. WebGL drawing and the rest of the game have separate costs.
