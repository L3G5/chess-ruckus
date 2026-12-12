# Curtain props

Place `FinaleProps.root` at `center(27)` in the same scene as the two figures. Their rest marks are ±.57 from that centre. Call `update(id,line,t,cast,poses,style)` after `Stage.arrange` and before rendering. The clock is the zero-based line plus the local fraction. Both signs use `Performer(1)`, so the left actor reaches the centre with `inside` and the right actor uses `outside`. The floor derives from the left figure's world root minus its posed lift.

Only a scene's first visit constructs geometry. Each rigid moving element is a single vertex-coloured mesh, with up to four visible at once during the cloth change. All animation uses current time and live transforms, including during a backwards seek. `clear()` hides the active group immediately. `dispose()` releases the geometry of every cached group, retaining the shared actor materials.

## What to look for

| Story | Physical business |
| --- | --- |
| mate-p | A dog-eared page levels for a royal signature, then slips out of sight before the violin mime. |
| mate-b | A large pair of red-handled shears waits for the gift announcement. Three successive cuts close on 4.25, 4.48 and 4.71. |
| mate-r | A velvet throne slides the same distance each way. The movers never turn it. |
| mate-q | A rose carries a tiny sealed card with a heart. The queen opens it, snaps it shut and moves it away as the king falls. |
| smother | A yellow handgrip swings from a strap fixed above the top of the frame. The king keeps hanging on as he asks for help. |
| scholar | A red pencil makes a check mark, accuses the offstage accomplice and raps the notebook. |
| fool | The king's breakfast egg jumps in a blue egg cup, then rocks at each tap. |
| double | The fork rings at the conductor's cues. The soprano finally spreads its prongs. |
| rush | The parcel carries a large address, a separate signature and a little pawn stamp. It lands down by the king's feet. |
| quiet | A silk hat emerges at the end of the scene, just in time to catch one spinning coin. The other king holds still through the catch. |
| repeat | The audience can see the lost spectacles from the very first frame. They slip slightly as the king checks his forehead. |
| fifty | The pie sits untouched between the kings. Its fluted edge and three pastry slits keep it legible from the elevated view. |
| bare | Matching edges of one piece of red silk meet until 4.18. The kings pull the halves apart, fold them into bow ties and straighten them one at a time. The ties stay pinned to the torso as their heads turn. |
| resign | The receiver swivels toward the king who is resigning, then back to the caller's ear, and finally toward the reluctant speaker again. |

The knight jump, the new ears and the bed measurement use only the figures. No object is created for those IDs.

## Rehearsal

Run from the repository root.

```sh
node --import tsx --test work/ru-finale-props/props.test.ts
node --import tsx work/ru-finale-props/sweep.ts
STEPS=27 node --import tsx work/ru-finale-props/fit.ts
node work/ru-finale-props/stills.mjs
STYLES=festival,court FRAMES=4.17,4.24,4.53,5 node work/ru-finale-props/stills.mjs bare
node --import tsx work/ru-finale-props/marks.ts mate-q 0 .32 2.3 5.52
```

The sweep checks transformed mesh vertices on both casts and all four sets, projects onto the 7.8-distance lens at .348 elevation, and records maximum step size, face count and draw calls. A projection taller than the crop is expected for the upper end of the tram strap. The change in position during the hat reveal includes the actor's jump. The fitting check samples side profiles on a .015-unit grid and deliberately excludes worn spectacles against their owner's head. It flags likely collisions for review. The browser sheets use the game's Stage on an ephemeral Vite port, isolated cache and 309×224 canvas for the default shots.
