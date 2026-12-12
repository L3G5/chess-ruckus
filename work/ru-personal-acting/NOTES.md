# Playing personal stories

Craft decisions after reading the three local books

- *Funny on Purpose* (sketch revision, performing and directing). Give every listener a discovery before the reply. Let the audience see a body change its mind, hold the result and clear the stage promptly. Save close facial details for the second look. The silhouette has to carry the scene at board scale.
- *How to Write Funny Characters* (trait versus drive, ironic situations). Give each player a concrete task. Repeat that effort when the circumstances turn against it. A rank can explain how someone carries themselves, but it cannot supply their purpose.
- *How to Write Funny* (subtext, physical comedy and misplaced focus). A piece may solemnly repair a tiny detail of its failed plan, or let its hands confess what its mouth denies. The callback can expose the cost of that obsession by changing just one part of the original action.

## Rehearsing a story

`personalPose(name, era, role, part, beat, t, side, seed)` returns a fresh `Pose`. Use the name from the English company roster for both players throughout. Supply each model’s current role, including a substitute or a promoted piece. The court and festival share a script and differ in the way the gestures fit their bodies. Each pair stays on its own marks. The sign points to the other player, +1 on the left and −1 on the right. Use the matching bearing of `side * Math.PI / 2`, including the solo. The stage handles reveal on the carved set.

| Beat | Part 0, named mover | Part 1, any nearby ally |
| --- | --- | --- |
| 0 | Starts at rest, sets up the action | Watches, then makes a discovery |
| 1 | Receives the reply, returns to rest | Answers, returns to rest |
| 2 | Starts again from rest after the gap, finishes at rest | Rests throughout |

The first two lines share a clock. Beat 0 at `t=1` agrees exactly with beat 1 at `t=0`. The solo has its own clock and needs no saved scene state. Each row in the three production files gives the lead, witness and solo tracks in that order. Each track takes two still shapes from `ru-live-acting/marks` and an action. The gesture and sound designers used the same wordless accents in both languages. Common points are .42 and .68 on the first line, .36 and .68 on the reply, .52 and .71 on the return. The seed changes the breathing and the time when each piece takes the floor.

- In court, Rita’s eyes chase the same pawn up and down while the listener bounces. In the solo her hands anticipate the descent and finally clap around it.
- Medieval Cider takes two steps to one side before discovering the cliff. The return is exactly two steps back. Moss raises both hands for the arriving roof.
- Modern Pip catches a strap halfway through his sales pitch. He lets go to offer the seat. Gus turns away to save his lunch. When the forks stop clattering he holds up the one thing he has left.
- A real prop never changes hands. The timing and the partners’ sight lines establish where a thing is. A knight’s long muzzle, the turned arms on a carved piece and a human’s loose sleeves each need a different wrist or head path.

## Checks

Strict TypeScript and six tests (`final-tests.log`) passed. The tests cover every listener role, both directions, exact handoffs, the approach to rest, independent seeks and clean gestures. A common body and seed still yield 192 different exchanges and 192 different solos. Motion samples (`final-motion.log`) are 1/200 of a line apart.

The costume sweep used the named cast, two seeds, 19 samples per line and five views (0°, ±45°, ±90°) of an adjacent pair. Across 145,920 paired frames the smallest gaps in square units were as follows.

| Set | Whole actors | Hand to other head | Glove to own eye landmark |
| --- | ---: | ---: | ---: |
| Court (`court-performance.log`) | .0359 | .0641 | .0302 |
| Festival (`festival-performance.log`) | .0060 | .0633 | .0410 |
| Medieval (`medieval-performance.log`) | .0159 | .0861 | .1466 |
| Modern (`modern-performance.log`) | .0316 | .0952 | .1481 |

A finer pass revealed a brief overlap of the projected costume bounds at the handoff in modern Rita’s fire drill. She now straightens with the weight. The repeat check (`modern-carry.log`) used 176 samples per line and found a minimum gap of .0588 for that scene. All soles and hands stayed above or on the board. These are samples of the two performers in the standard costumes. They do not cover every possible cast or custom photo. A single performer’s own gloves can meet during a clap, a catch or a handshake.

Run from the project root

```sh
zsh work/ru-personal-acting/results.zsh
TSX_DISABLE_CACHE=1 ONLY=Rita STYLES=modern FULL=1 FRAMES=175 ANGLES=45,0,90,-90,-45 node --import tsx work/ru-personal-acting/sweep.ts 43 122
ON_BOARD=1 node work/ru-personal-acting/stills.mjs Pip Agnes Rita Dot Gus Hector Moss
```

The [court](screens/board-court-Pip-1.webp), [festival](screens/board-festival-Pip-1.webp), [medieval](screens/board-medieval-Pip-1.webp) and [modern](screens/board-modern-Pip-1.webp) contact sheets use the game stage at one-square spacing. The geometry and rendering scripts are adapted from the club rehearsals.
