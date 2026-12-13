# Анонимный источник · Anonymous source

## Preparation and table read

I first read the sketch, timing and physical performance discussions in Joe Randazzo’s *Funny on Purpose*, the passages on casting opposites and an anxious character beside an unflappable one in Scott Dikkers’s *How to Write Funny Characters*, and his discussion of physical comedy, subtext and rhythm in *How to Write Funny*. My working rule for this duet was to watch the prop. A reporter who respects an interviewee’s privacy would lower the microphone. This one lowers it to keep recording.

I read both languages of the [six current exchanges](../ru-six-voices/six.ts) and the [selection code](../russian-comedy/pairs.ts) before blocking. The bishop can be caught repeating the insult, offer to disguise a voice, point away to help an escape, recruit a soprano, dictate a confession or read the boss’s comment about jumping. I also checked the numbered readings in [the original book](../writers-room/captures.ts), [Medieval](../eras/medieval-captures.ts) and [Modern](../eras/modern-captures.ts), and the corresponding [Russian](../ru-classic/index.ts) [period](../ru-medieval/index.ts) [versions](../ru-modern/index.ts). The microphone, raised palms, pointing away and jump suit both the live broadcast and the supposed private exchange. None of the readings requires a second actor to take the mic. The other two B × P scenes concern fishing and sunflower seeds.

## Scratch work

* The original rehearsal sheets in `screens/old-*` show a hand-sized mic drawn back by the time the pawn jumps. In Festival portraits the hands line up with the face. In Modern the bishop finishes with clasped hands and the shot has lost the prop.
* I considered a privacy screen and a stick-on moustache. Each hides the very expression that should make the exit funny. A scrum of reporters implies extra actors. A camera would repeat the queen’s portrait. The silver microphone can do this alone.
* Draft one keeps the contrast of a complicit finger pointing one way and a remarkably industrious microphone hunting the other way. The pawn crouches, jumps, gives up the square. Each time the reporter is a little late. On the third try the bishop interviews the floor.

## Final staging

Слон показывает, куда бежать. В другую сторону тянется микрофон. Пешка пригибается. Микрофон тоже. Пешка подпрыгивает, обе ладони вверх. Микрофон догоняет её, когда она уже летит вниз. На последний вопрос отвечает паркет.

The finger sends the audience one way while the microphone goes the other. The pawn crouches just under the grille. Half a beat later it dips too. The pawn springs high, hands in the air. The reporter overcorrects and misses again. The bishop holds the microphone to the vacated square and looks to the audience for an answer. The pointed finger belongs to the same performer all the way through the turn. The silver grille and red diamond carry over from the old station microphone. The prop stays in the bishop’s hand through both misses and the final tap. No neighbour needs a speaking part.

| Action time | Movement | Sound cue |
| --- | --- | --- |
| .234 | Begins the broadcast | Switch |
| .354 | The barrel extends towards the pawn | Short slide |
| .434 | The pawn crouches | Squeak |
| .487 | The mic finds the lower mark | Low note |
| .548 | Both palms go up at the top of the jump | Spring |
| .584 | The mic overshoots | Rising slide |
| .663 | The pawn has disappeared | Let the next impact read |
| .699 | Silver grille on the empty tile | A single small wooden tap |
| .795 | The bishop lands | Base on board |

[The act](index.ts) owns the timing. One step back on the shortest diagonal makes room for the boom. [The three meshes](props.ts) use the true far hand in the torso frame, project the grip onto the diagonal, and solve the angle and extension to the target height. The grille stays round. The barrel alone grows. The bishop dips the instrument to a height of one grille radius just as the source disappears.

### Review decisions

1. In the first pass, raising the mic in the foreground hid the point. The bishop now faces us first and holds the mic in the opposite hand. The two directions are clear together. The palms going up in the following shot repeat the same wide outline.
2. The portrait check found that the pawn’s glove brushed the frame during the glance and the bishop’s during the release. The hand arcs pass behind the edge now. A closer check also caught a Festival glove near another spectator on the last step. Pulling in that elbow freed the diagonal.
3. An early crouch changed the scale of the pawn before it jumped, violating the engine’s one-way retirement. The final version uses stretch, tilt and eye direction. The pawn stays at full scale until the exit. The wider base needed a shorter reach at the low point and the left and right arms needed separate paths there.
4. In the English and Russian phone previews the response from the boss coincides with the pawn’s jump. The joke in the candid live broadcast is in the pause before the mic follows. The gallery’s single still works well at .61 on the slow clock, near the apex. On the full board the red station block and the pose are much easier to see than the individual fingers or pupils.

## Wiring and tools

The first `b.p` slot of [the choreography](../choreography/captures.ts) takes `source`. The first `bp` slot of [StageProps](../props/index.ts) takes `sourceProps`. The fixed camera side for both microphone and fishing tackle uses `pair==='bp'&&!spec.interlude`. The [private Vite hook](insert.mjs) inserted these links for review. It skips each file once registered. The old film sheets, successive drafts and generated logs are kept locally in `screens/`, `drafts/` and `.cache/`.

The red station block at the duck is about halfway down the diagonal. [The sightline probe](sight.ts) uses the director and the actual Bxg7 position. The registered mark is .53. The interval .45 to .56 calls on the f7 pawn from Black’s seat with both Court and Festival. The old .16 mark aimed back towards the reporter. The selection of lines, cast links and seeds are unchanged.

The rehearsal harness builds on [the riverbank review](../ru-riverbank), [the contact helpers](../ru-angle/contact.ts), [the studio](../ru-door-knock/model.ts) and [the depth masks](../critic-sight/masks.js). It uses loopback servers only. Run from the repository root. Include `FILM=1` for the optional FFmpeg clips.

```sh
d=work/ru-source
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/source.test.ts" work/props/props.test.ts work/choreography/choreography.test.ts work/ru-angle/camera.test.ts work/ru-six-voices/six.test.ts
node --import tsx "$d/sight.ts"
DENSE=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/gallery.sh"
GAME=one-step node "$d/live.mjs"
GAME=sacrifice DESKTOP=1 PHOTO=1 node "$d/live.mjs"
GAME=duck QUICK=1 node "$d/live.mjs"
GAME=one-step STYLE=modern SHOTS=1 READING=en node "$d/live.mjs"
```

### Final checks

* The scoped type check passed. The rehearsal and project suites above passed all 26 tests against the registered files. The new tests include grip-to-glove distance on 160 full-size poses, the grille’s height and position over the destination, monotone departure, mirrored hands, actor ordering, scrubbing, mesh reuse and reduced motion.
* [The crowd probe](measure.ts) placed seven neighbours around the landing square. It sampled 249 times for each of 128 combinations of cast, side, angle, portrait setting and seed. All 31,872 samples cleared the probe. It flags more than two shared vertex cells at a resolution of 1/60 square, checks portrait depth separately and accounts for the intended joins, grip and folded hands. The probe does not prove clearance between samples or detect every triangle intersection.
* [The gallery](review.mjs) rendered 16 sheets, each with 12 images, plus 30 fps Modern and quick Festival clips. These include the two camera sides, normal and enlarged windows and placeholder portraits. The smallest sampled margin was 7.995% of a frame dimension.
* [The live check](live.mjs) sampled Bxa6 and Bxg7 on a phone and Bxf7+ on desktop. Each used all four sets, both seats, zoom on and off, regular and portrait actors and twelve action times. In all 1,152 samples the grille was visible, with no measured crop or caption overlap. The smallest visible microphone head and station block covered about 86 square CSS pixels. For Bxg7, the f7 pawn made room from Black’s seat in all four casts.
* The depth masks compared each actor’s visible head pixels with those of the same pose in isolation. Through .62 for the departing pawn, and through the tile tap for the bishop, all 1,056 close-up measurements retained the whole head silhouette. The 1,056 full-board measurements retained at least 98.2%. Full-board views can still be oblique, with a minimum facing cosine of .291 compared with .764 in close-up. These results describe the three games and viewing conditions above. Individual camera orbits and other positions can differ.
