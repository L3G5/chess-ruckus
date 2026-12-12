# Choreography notebook

## Reading and starting decisions

I read the local Markdown editions before designing the motion.

- *Funny on Purpose*, especially the sketch, editing and animation chapters. Plan a readable silhouette, a real-world tell and a simple payoff. The cut matters as much as the windup. Let a reaction be legible with voices turned off. Keep the pair in one miniature scene, with both taking it seriously.
- *How to Write Funny Characters*, especially the contrasting archetypes and how to rework them. Start from a recognizable human behavior. A pawn overpromises on the first day of a temp job. A horse takes its ceremonial responsibilities seriously even when off balance. A bishop wants news first and knows exactly when to pretend to be shocked. A rook has the precision and patience of someone about to fail an inspection. The queen expects an encore at the worst possible time. A king wants to look in command while working out the exits.
- *How to Write Funny*, especially on implied meaning, physical comedy, overstatement, misplaced attention, and refinement. Every flourish has to betray something about these little people. An actor trying too hard to look casual after a jump, or keeping a toast absolutely level while the rest of them falls over, is more memorable than arbitrary jitter.

## Scope and constraints

- Runtime code and tests stay under `work/choreography/`. No assets, timers or rendering library are required. Seed plus normalized clip time fully determine the result, so dropped frames and instant replay are safe.
- World space uses one unit per square. Local front is +Z. Left and right identify the viewer's sides. Gloves begin at X ±.31, Y .37 and Z .10. The base pivots at the board, the head at Y about .55. Heights are about .78 for pawns, 1.05 for horses, 1.15 for bishops, .96 for rooks, 1.22 for queens and 1.30 for kings.
- One sidekick beat per board interaction. The animation contract separates a reaction from its scheduling, dialogue and content permissions. The game decides when a gag is welcome.
- Captured actors use a second track. Castling has a rook track. Both tracks share the same clip clock as the mover. Position paths are separate from local acting and destination-dependent facing.

## Runtime and checks

- `index.ts` exports the rig types, rest pose, movement and reaction samplers, durations and normalized event markers. `routines.ts` contains 12 different named routines for each of the six roles, varied further by seeded timings, handedness and emphasis. `captures.ts` pairs each of six attackers with each of five legal victims. En passant and two opt-in flirts have additional scripts. `moves.ts` handles promotion, castling including swaps and stationary Chess960 cases, and deliveries. `reactions.ts` contains the idle motion, paired gags and ensemble cues.
- `node --import tsx work/choreography/choreography.test.ts` verifies 10 groups of numerical and content checks. The first run caught a secondary gesture resetting a raised palm during the apology. Corrected the hand layers, reran all 10 successfully.
- In the Vite dev server, open `/work/choreography/review/` to inspect seven stills per act. The development-only choice of rig, seed and camera angles is independent of gameplay. Running `node work/choreography/review/render.mjs` writes local sheets to the ignored `review/frames/` directory. With an existing Chromium installation, set `CHROMIUM_PATH` to its executable. Optional arguments are clip groups, for example `"reactions,54,90,43,festival" "p takes" specials`. Initial sheets with the Festival figures revealed a low glove and insufficient room for the horse to bow.
- `node --import tsx work/choreography/review/geometry.ts 43 --sweep` checks projected mesh separation using the same production figures. Append `--court` for the carved models. After correcting the lateral withdrawal and arc, the slap misses across all nine sampled bearings. Corrected the travel gap, recoil timing, rocking radius and crossing gestures. At seed 43 the Festival mesh sweep showed separation across all tested heads. The Court probe flagged a partial rotation at the end of the horse somersault caused by scaling full angles on the carved rig, reported to the renderer author for correction. Projection tests can overstate contact and do not cover every board arrangement.
