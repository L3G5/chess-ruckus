# Two solemn vows

The departing bishop checks for witnesses and whispers into the narrow end of the red listening trumpet. The winner turns its bell toward the audience. Two pulses escape before the whisperer can cover the opening. Now the winner listens to the audience instead. He gives the back row a nod and points up to them.

Уходящий слон «Нас никто не слышал?»
Второй слон «С галёрки просят повторить.»

## Staging

Before blocking, I read the passages on timing and physical performance in *Funny on Purpose*, the authority and clumsiness chapters of *How to Write Funny Characters* and the irony and exaggeration chapters in *How to Write Funny*. One man has checked every direction except the one his own words will go. His partner politely takes requests. Losing the secret only hurts if the audience sees him try to save it.

The colour, rubber cup and telescoping brass fittings refer back to the [bishop listening to the floor](../ru-bishop-ring/NOTES.md). The new swivel sits just above the winner’s fist. The winner tips the bell, the handle stays upright and the stem follows the actual camera-side palm. The speaker’s far glove sweeps under the tube and rotates outward across the rim. The nearer hand starts as a screen around his mouth. On a portrait the hand moves aside to clear the edge of the frame.

| Action time | Performance |
| --- | --- |
| .129 | The whisperer checks over his shoulder. |
| .235 | The trumpet opens in profile. |
| .301 and .366 | Two confidential syllables. |
| .376 through .474 | The bell swings toward the front row. |
| .478 and .523 | The amplified whisper gets out. |
| .558 through .608 | Palm across the bell. The stem dips under the blow. |
| .649 | The winner turns an ear to the back row. |
| .656 through .759 | The speaker ducks and retires. The horn is away by .715. |
| .795 through .858 | The winner lands, nods and points to the gallery. |

The shared score and dialogue use the same action clock. The proof clips are silent.

## Repeat the checks

Run from the repository root. The browser uses an ephemeral loopback port with file watching disabled. Vite stores its cache here. Generated checks and pictures go into the ignored .cache and screens directories.

```sh
d=work/ru-ear-trumpet
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/gossip.test.ts" work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --skipLibCheck --types node,vite/client "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/proof.sh"
```

Omit `FILM=1` to make the stills without FFmpeg. To inspect the covering hand alone, try `TIMES='.518 .535 .558 .604' node work/ru-ear-trumpet/review.mjs festival,crowd,43,detail`.

## Evidence

All 21 tests in the combined command passed. The two new tests check the title and expression order, arrival time over three distances, palm contacts, rewind with reversed actor order, reduced motion and prop clearance. The directory passed strict TypeScript checking.

The mesh probe sampled 128 casts at 108 marks apiece. It uses both camera sides, two view elevations, seeds 41–44, both colours, all four styles, standard and synthetic portrait heads and seven occupied squares around the landing. Distances are in board squares.

* From .18 through .70 the greatest sampled distance between a glove vertex and the handle was .0047. The whisperer’s head stayed between .011 and .080 from the cup during the whispered line.
* From .558 through .608 the nearest covering glove vertex was within .0044 of the brass rim in bell coordinates. The probe sees the expected glove contact on the rim and the human actors’ own hands together near rest.
* No sampled vertex was below the board. No pair of actors or spectator shared more than two vertex cells per pair of parts. The portrait check found no intrusion above .002. A 1/60-square vertex grid and discrete frames can miss intersections between samples.

The browser probe used Chromium software graphics at device scale one. It drew 36 phone sheets, 16 desktop sheets and four additional phone sheets for edge captures. The library includes normal and enlarged views and a reversed cast. Live moves include the opening ending in …Bxf6, crowded central exchanges, Bxa8 and …Bxa1, and both directions of the full a1–h8 diagonal. Zoom, unzoomed play, normal speed, slow captures and synthetic smiley portraits are represented. Each live case checks the landing square and removal of the captured actor. The smallest sampled margin around the two actors and trumpet was 6.37 percent of the corresponding viewport dimension.

The prop is easiest to read at full size in the library or during the close-up. Without zoom the hand is small on a phone. The clips sample the animation clock at 30 fps including both endpoints. They do not measure hardware frame rates, actual portraits or sound.

| Local file in screens | Shot |
| --- | --- |
| final-court-phonemovie-42.mp4 | Ebony library |
| final-modern-centralmovie-41.mp4 | Modern …Bxf6 in the opening |
| final-festival-crowdblackreversephotomovie-44.mp4 | Reversed crowded Festival board with portraits |
| final-medieval-phonequickmovie-43.mp4 | Medieval library with slow motion off |
