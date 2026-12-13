# The front row

13 December 2026, 01:30–02:03 UTC. A pair of actors can be in frame and still disappear behind a neighbour. The [independent camera review](../critic-sight/REPORT.md) found cases where the pair stopped short of the place the director had expected. One was the bishop trying to get the upstairs rook to be quiet.

## Decisions

1. Use four marks for the capture camera. Sample the mover at .40 and .50, include the victim, and allow a little space between them. Try the player's current side as well as views to the left and right. Cap the elevation at 55 degrees so we can still read faces under hats.
2. When a close neighbour is still in the way, let just that piece [make room](../ru-spectators/NOTES.md). Project the two actors into the chosen camera's coordinates. Try a displacement away from the visible overlap. For the very largest Fantasy crowns and horses, leave the observer standing if moving would put two heads in the same place.
3. A common threshold for all roles made spectators react during about 35% of captures in the trial season. Most of the expendable reactions were low pawns. Increase the threshold for pawns from .063 to .10. Real matches now give the front row a silent beat on 3,232 out of 15,168 opportunities (21.3%). The 120 games contained 1,896 captures seen from two seats in four sets. The same bystander made consecutive appearances 232 times.
4. Keep the stage quiet if the close-up, physical comedy or normal motion is off, on the partner board, or when the chosen observer is performing another part. Nobody speaks in this bit of live play. The [six full library scenes](../ru-spectator-reel/NOTES.md) give each role an answer to an aggrieved member of the audience.

## Sightlines

For each camera, sample six moments during an actual capture. The [visibility pass](../critic-sight/masks.js) measures how much of each actor and prop is hidden by a bystander. Each view counts at most once per column, at its worst sampled moment. A "body" includes the full figure. Very small slivers are excluded. The court, Fantasy, medieval and modern sets each have 460 distinct views. En passant and promotions with no alternate staging count once. The desktop comparison includes the new [bishop](../ru-mop/NOTES.md) and [pawn](../ru-zucchini/NOTES.md) blocking.

| 1,840 distinct views each | Body over 25% hidden | Body over 50% hidden | Face over 25% hidden | Prop over 25% hidden | Framing or text cuts off over 1% |
| --- | ---: | ---: | ---: | ---: | ---: |
| Revised camera, still neighbours, earlier props, English desktop | 46 | 2 | 10 | 35 | 0 |
| Final ensemble, English 1366 × 768 | 10 | 0 | 3 | 20 | 0 |
| Final ensemble, Russian 390 × 844 | 9 | 0 | 3 | 20 | 0 |

The 297 leans in each set of 1,840 are 16.1%. This deliberately crowded fixture list has a different mix of roles from the legal season. Some hands and props still go behind a neighbour for part of a beat. No one disappears to clear a view.

## Repeat the final measurement

```sh
node --import tsx --test work/ru-angle/camera.test.ts
node --import tsx work/critic-repertory/games.ts 40 > work/critic-repertory/games.log
node --import tsx work/ru-angle/season.ts
TAKES=story,first,encore node work/ru-angle/measure.mjs house
TAKES=story,first,encore LANG_BOARD=ru LAYOUT=390x844 node work/ru-angle/measure.mjs matinee
UNIQUE=1 QUIET=1 node work/ru-angle/summary.mjs house matinee
```

To see a scene, add `--shots` and restrict the batch, for instance with `SELECT=corner STYLES=medieval SEATS=b`. Images and measurements are local. The following was the comparison sequence during development. Running it on today's code uses today's props and thresholds.

```sh
TRIALS=unassisted node work/ru-angle/measure.mjs first
TAKES=first,encore TRIALS=unassisted node work/ru-angle/measure.mjs previous
node work/ru-angle/choose.mjs first previous
PICK=focus TAKES=story,first,encore TRIALS=left,right node work/ru-angle/measure.mjs alternate
node work/ru-angle/diagnose.mjs
TAKES=story,first,encore node work/ru-angle/measure.mjs heads
SEASON=5 TRIALS=unassisted,current node work/ru-angle/measure.mjs live-games
node work/ru-angle/frequency.mjs
```

### A clear view of the instrument

The two actors can be in full view while their neighbour hides a steering wheel. For the first driving lesson, shared ear trumpet, stethoscope and autograph, project one extra mark between the actors when deciding whether a neighbour should lean aside. `camera.test.ts` covers the b8 spectator on a corner house call and the d1 spectator in the bishops’ conversation.

In 624 matching board views, the number with over 25% of a prop hidden went from 8 to 0. Extra spectators went from 89 to 106. Frames with over half a hand blocked went from 17 to 13. The 390 × 844 run also had zero blocked props above threshold, 14 hands above threshold and no clipping above 1%. The next priority is the queen's conducting arm in Q×R. A separate promotion sweep of 1,152 wide and 1,152 close views found zero crops.

### Keeping the microphone up

The bishop now holds the microphone through the first of the source’s two frantic attempts to hide. Keeping it out longer put the capsule behind f7 in Bxg7 and behind g7 in a busy Bughouse Bxh7. In four views another pawn covered at least a quarter of the prop. A second sightline at .16 of the way from the bishop to the victim invites that one listener to lean aside. The [regression test](camera.test.ts) replays the legal Bxg7 sequence.

Repeated the 624 shots at both 1366×768 and 390×844. With the same seven samples in each take, zero views lost over a quarter of a prop or a face. Six per size still lost over half a hand at one instant. No crop or subtitle cost over one percent. Each layout recruited 122 spectators across the 624 views, up from 118.

The rule and stamp also share the [measurement routines](contact.ts) for sampled mesh crossings and actual portrait clearances.
