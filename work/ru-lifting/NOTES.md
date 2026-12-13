# Тяжёлая атлетика · Heavy lifting

Ладья учит королеву поднимать тяжести.

— Сперва согните колени!

— Чьи?

Ладья присела показать. Королева одной рукой её подняла, другой вымыла под ней пол.

— Да вы так до Олимпиады дойдёте!

— Мне бы теперь до коврика дойти.

---

The rook gives the queen a weightlifting lesson.

“Bend your knees first!”

“Whose?”

The rook squats to demonstrate. The queen picks him up with one hand and mops underneath with the other.

“You could go all the way to the Olympics!”

“I’d settle for making it to the rug.”

---

This is the actors’ premise. The sketch plays without words. The lesson gives the rook a reason to flex first. The queen repeats that flex at the end to pretend she meant to slip. The title and `qxr-encore` stay the same. Each set keeps the [three original exchanges](../encore-writing/index.ts), the [shared line about the mop and its own extra exchange](../ru-entracte-royals/royals.ts).

## Performance

The first column uses the [action clock](marks.ts). The second gives elapsed time in the [slowed replay](../choreography/timing.ts). The [score](../ru-pair-foley/second.ts) puts a cuff pop on each flex and a squeak on each change of direction.

| Action | Slow | On screen |
| --- | --- | --- |
| .232 | .153 | The rook shows off both biceps |
| .315 | .220 | The rook bends. The queen slides a palm under the rim |
| .424 | .343 | The whole tower comes up at once |
| .487 | .467 | The mop reaches the far side of the square |
| .500 | .500 | The gallery still catches the rook looking down at the mop |
| .532 | .577 | Backstroke. The rook follows it with both eyes |
| .577 | .658 | The second swish leaves a puddle |
| .652 | .749 | A flick sends the tower spinning off the palm |
| .787 | .861 | The queen skids on the freshly washed floor |
| .864 | .914 | She lands on the destination square |
| .910 | .944 | She turns the flailing arm into a flex |

[Both actors](index.ts) share a height mark. The far hand compensates for the queen’s lean and stretch to put the fingers under the plinth. The [mop](props.ts) telescopes between the actual near fist and a socket just above the floor. Its cotton strings stay on the board as the pole changes angle. A puddle and a cluster of bubbles bring the assembly to five moving meshes. The whole sketch can play in either direction from a single time sample.

The queen stops .978 squares short on a rank or file. Along a diagonal she stands .143 squares farther back, tucks the mop elbow in and passes between two neighbours on the way out. The [close-up](framing.ts) follows the tower up and returns to the floor for the slip. At the far corners the wide view uses the same allowance for height as the flying lesson.

## Review

The [nine regression tests](lifting.test.ts) passed alongside 22 related tests. Strict TypeScript checks passed. The tests exercise undo and redo, reduced motion, seeded takes, reversing the sample order and changing the near hand. They project the supporting fingers into the moving foot of the rook. During the carry, the highest glove vertex inside the central pad stays within .03 squares of the plinth plane. The grip meets the telescoping shaft at its moving end. The cotton stays within .011 squares of the board throughout the sweeps.

The [geometry sweep](measure.ts) samples 286 poses per cast in 128 rank setups, 128 diagonal setups and 32 five-square file setups. It checks the three routes separately so each densely occupied board can expose a different collision. A high felt crown needed less tilt, and the near mitten needed a shorter reach while crossing the diagonal. No unexpected contact exceeded two shared vertex cells on a grid of 60 cells per square, and sampled portrait penetration stayed below .002 squares. These probes can miss contact between vertices or frames.

The [legal positions](reply.ts) keep 31 pieces until the second queen-on-rook capture. The black queen takes on a3, the white queen reaches the far corner from b7, the two actors share a crowded file on e6, and a six-square approach crosses the sixth rank to a6.

On a 390 × 844 phone the [live review](live.mjs) measured 5,504 frames across the four positions, two seats, two zoom settings, four sets and both regular faces and portraits. No actor or prop was cut by the frame or covered by dialogue. At the poster mark no bystander covered either regular face. The return stroke on the crowded e-file was the hardest to see from behind the queen. A wider sweep brought its smallest visible mop area from 16.0 to 43.2 square CSS pixels with zoom off. In the four phone games the smallest close-up area was 427.5 square CSS pixels across the full strokes. A desktop pass, a normal-speed corner game and a denser sweep of the e-file brought the [combined review](visibility.mjs) to 10,176 samples. All cleared the frame and caption. At .500 both regular faces were unobstructed in all 50 close-ups. The same held for the queen at .906 and .924. Other board positions can have different sightlines.

The [gallery check](review.mjs) rendered sixteen sheets of twelve frames. Every visible mesh vertex cleared the edge by at least 9.8% of the frame dimension. The [scored replays](scored.mjs) are `clips/scored-modern.mp4` at the slower speed and `clips/scored-festival.mp4` at normal speed. Across their 105 frames the narrowest margin was 7.26%. The lowest correlation between a decoded sound onset and the original stereo mix was .9968 across ten cues per film, including all three strokes and both cuff pops.

## Rehearsal

Run from the project root. The [Vite setup](insert.mjs) leaves the production hooks intact once installed. These checks write local evidence into the ignored directories under this folder. Omit `SWEEP` for the fast test run.

```bash
d=work/ru-lifting
SWEEP=1 bash "$d/verify.sh"
bash "$d/evidence.sh"
FILM=1 MIX=1 bash "$d/gallery.sh"
```

For the two views of the corner capture with portraits, use the same action time for both seats.

```bash
GAME=edge STYLE=festival MARKS=.5 PHOTO=1 SHOTS=1 node work/ru-lifting/live.mjs
```
