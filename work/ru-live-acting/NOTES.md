# Acting the live dialogue

The entry point is `livePose(key, exchange, actor, line, t, side, seed)`. The exchange is the zero-based row of `liveBits[key]` before filtering. Use actor 0 for A, actor 1 for B. When B opens, B still has actor index 1 throughout. `line` switches from 0 to 1 at the start of the reply. `t` runs from 0 to 1 within each line. Each actor keeps the same seed. The left mark has side +1 and the right mark −1. Use a bearing of side × π/2 and reveal 1 for both. Marks in rehearsal are 1.14 squares apart. The script picker handles language and cheeky mode. Only a pawn in a `rude` scene ever gives the cheeky gesture.

The 135 rows in `scenes.ts` give each actor a speaking and a listening task. The row order matches the script order. `marks.ts` poses the body, head and both gloves, then plays a short action leading into the pose. `business.ts` adds the shared action. Both actors can follow the same object or interrupt one another. Timing is absolute on a two-line clock. Single frames can be sampled independently. The poses agree exactly at the seam and the final pose holds through the end. The gestures continue to read with the audio muted.

## Rehearsal notes

* In `castle` row 4 the king takes two unsteady steps. The rook hunts for a camera and the king blinks at the flash. The camera also comes out in `repetition` row 4, where the kings take turns spoiling the photo.
* In `near` row 3 a lunch of fish travels from face to face. In `pass` row 4 an invisible button comes loose and the pawn goes airborne.
* In `mock` row 3 the queen catches up with her imitator. In `draw` row 3 both kings remember the distance rule just in time. In `race` row 2 the pawn pulls both elbows in to change clothes. In `reversal` row 5 the actors look up at the player. In `home` row 4 the king demonstrates the new gym.
* The caller controls camera, timing and transitions from normal play. All poses use the floor correction of the largest sole to allow unknown promoted and transferred roles. Sight lines use the situation, so a tiny attacker and a tall attacker share their angle.

## Checks

Run `TSX_DISABLE_CACHE=1 node --import tsx --test work/ru-live-acting/acting.test.ts work/ru-live/live.test.ts`. All nine checks pass, including mirrored actions, state isolation, safe gestures and held reactions. Strict TypeScript also passed with node and vite/client types.

The [first geometry sweep](before.log) caught a pair of touching hands in the draw. The [second](check.log) found a glove reaching too far during a costume change. After folding those elbows, the [last sweep](final.log) sampled 151,200 paired frames across four styles and five seeds. The smallest gap between the two actors’ hands was .0237 squares. Their hands cleared the other head by at least .1157. The lowest hand was .0875 above the board. The highest crown reached 1.7297. These are mesh bounds at sampled times. The bounds of a single actor’s own hands can overlap when clapping, gesturing at the chest, or folding arms. The sweep uses a test cast, without portraits or caption overlays.

`TSX_DISABLE_CACHE=1 FRAMES=27 node --import tsx work/ru-live-acting/clearance.ts 0 1 2 3 4` reproduces the geometry sweep. `stills.mjs` and `clearance.ts` are adapted from the anecdote rehearsal tools. A sample [festival sheet](screens/festival-race-2-1.png) and [modern sheet](screens/modern-race-2-1.png) show the final movement. Reproduce them with `FRAMES=0.35,0.65,0.9,1.23,1.65 node work/ru-live-acting/stills.mjs race-2 castle-1 castle-4 promotion-7 repetition-5 reversal-5 draw-3`. The shots render through the regular game Stage and use a .348-radian elevation, a height of 2.15 and a pivot .72 above the board.
