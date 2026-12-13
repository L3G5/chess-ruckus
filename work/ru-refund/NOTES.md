# Карманы наизнанку · Empty your pockets

В электричке ладья-контролёр поймала слона без билета.

— Выворачивайте карманы!

— Пусто. Хотите, бесплатно фокус покажу?

Слон тряхнул ухом. На ладонь контролёру упали три копейки. Ладья потянула себя за ухо. Выскочил рубль величиной с колесо. Слон ухватился за рубль и полетел.

— Эй! Вы же сказали, бесплатно!

— Показать бесплатно. Научить — рубль!

On the train, a rook catches a bishop riding without a ticket.

“Empty your pockets.”

“Nothing in there. Like to see a free trick?”

The bishop wiggles one ear. Three pennies drop into the inspector’s palm. The rook tries it. Out pops a pound coin the size of a cartwheel. The bishop grabs the rim and sails away.

“Hang on! You said it was free!”

“The trick’s free. Lessons are a pound.”

## Playing the joke

This little story is the actors’ rehearsal. In the game the rook points at the bishop, who shows two empty palms. With the first clink the rook looks down at the money. By the third the other hand is already on its way up. The copycat’s coin grows so large the bishop has to jump to catch it. For a moment the weight nearly flattens the bishop. Then the coin takes the bishop away like a balloon. One hand hangs on. The other waves goodbye.

The rook wins the square and gets three pennies. Then it occurs to the rook that there might be more money in the other ear. The two hands go up separately, with a flinch for each.

The [act](index.ts) retains `rxb-encore`, the original title and all five readings for each set. The [three numbered exchanges](../encore-writing/index.ts) get a visible refund, an improbable amount of loose change and a bill paid by the listener. The [shared exchange and the set readings](../ru-entracte-towers/towers.ts) supply the ear trick, the singer’s fare, the vow of poverty and the six aunts. The props carry only a stamped numeral. The action works in silence.

## Timing

The [choreography](index.ts) and [score](../ru-pair-foley/second.ts) share the first column. The second gives the same marks on the [slowed replay clock](../choreography/timing.ts).

| Action | Slow | Cue |
| --- | --- | --- |
| .158 | .101 | Both palms empty. |
| .226 · .270 · .314 | .148 · .182 · .219 | Three pennies come out of the bishop’s ear. |
| .332 · .376 · .420 | .235 · .281 · .337 | Three clinks rise in pitch as the rook catches them. |
| .458 · .466 | .402 · .418 | The rook tugs. A fourth penny pops out. |
| .536 | .586 | The ring drops in pitch as the coin swells. |
| .560 | .631 | The die catches the light in the [Gallery poster](../../src/library/pace.ts). |
| .585 · .607 | .670 · .699 | The bishop grips the rim. A gong, then a soft squash. |
| .618 · .658 | .712 · .755 | Liftoff and a farewell wave. |
| .723 | .813 | Both bishop and coin have vanished. |
| .795 | .867 | The rook lands. One last jingle. |
| .837 · .866 | .896 · .915 | The rook stops up one ear, then the other. |

## Staging

- The [mint](props.ts) builds five meshes. Three small coins flip face up and stack in the cupped palm. A fourth expands from the same .251 square diameter to 1.17 squares across, taller than the crouching bishop. One extra mesh carries the double glint. All four coins have two faces so a turn or a mirrored shot keeps the numeral legible.
- Each flight begins at a posed hand. A blend at each end keeps the free arc independent of any further wrist movement. During the getaway the gripping hand stays at one fixed point on the rim. The figure keeps full size through .640. The coin and figure then use the same shrinking curve. Every frame can be sampled directly, including a backward seek through the catch.
- The seed changes how high the two characters jump and how far the bishop cocks the head. Festival mittens start reaching a shade later. The human casts keep their elbows close and open the arms before lifting them from the chest. Portrait wearers use smaller head turns and a wider wrist sweep.
- The [camera](framing.ts) holds the space between the faces, rises with the growing coin and widens briefly for the escape. The first high launch cropped the rim in the White Rxc5 opening on a phone. A lower initial lift lets the bishop swing under the coin before climbing out of view. The camera waits for both ears before pulling back. With zoom off and the players looking straight down a file, the big penny turns its face toward the audience and flies to one side of the bishop.

## Legal play

Each [opening](reply.ts) begins with all 32 pieces and reaches the second rook capture of a bishop with 31 still on the board. The first capture uses seed 49 and the reply uses 43. Undo returns to the first capture. Redo restores the same trick.

| Case | Game |
| --- | --- |
| Short file | 1. a4 h5 2. Ra3 Rh6 3. d4 d5 4. Bg5 Bg4 5. Rg3 Rg6 6. Rxg4 Rxg5 |
| Edge | 1. a4 h5 2. Ra3 Rh6 3. d4 d5 4. b4 Rd6 5. Bh6 Bh3 6. Rxh3 Rxh6 |
| Rank | 1. a4 h5 2. Ra3 Rh6 3. d4 d5 4. Bg5 Bg4 5. Bf6 Bf3 6. Rxf3 Rxf6 |
| Centre | 1. a4 h5 2. Ra3 Rh6 3. d4 e5 4. Bf4 Bc5 5. Rc3 Rf6 6. d5 Rxf4 7. Rxc5 |

## Checks

The [nine regressions](refund.test.ts) exercise both seats, every set, the four opening sequences, undo and redo, all five readings, reduced motion, longer rook moves, camera timing and the final landing. They measure the actual hand positions at the ears, the three airborne arcs and stack, and a fixed grip on the coin through the escape. Reversing draw order or scrubbing back from the last glint restores the same meshes and transforms. A separate pass checks a portrait on either performer alone and both together.

The [mesh probe](measure.ts) uses 128 casts across four styles, two seats, two viewing angles, two portrait settings and four seeds. On the short approach it checks 299 poses beside ten neighbors. The [long approach](fixture.ts) puts twenty neighbors along a six-square file and checks another 179 poses from both ends. The probe flags more than two shared vertex cells at 60 cells per square or over .002 square of penetration into a mounted portrait. It allows costume joints, folded arms, the glint on the rim and fingertip contact with the money. It resamples overlapping pennies on a finer grid and follows the shrinking bishop at the original resolution. These samples cannot rule out contact between individual triangles or between sample times.

All 30 focused tests passed across the act, dialogue, props and sound, along with strict TypeScript. The 61,184 sampled poses showed no unexpected contact or dip below the board.

The [live checks](live.mjs) combine both seats, both zoom settings, ordinary faces and a pair of synthetic smiley portraits. The four main phone games each use 38 marks. The detail pass checks the Festival flights and flinches at intervals of .003. The `FAST` run disables slow motion while keeping the normal game speed.

| Game | Viewport | Samples | Closest screen edge |
| --- | --- | ---: | ---: |
| Rxg5 | 390 × 844 | 1,216 | 7.0 px |
| Rxf6 | 390 × 844 | 1,216 | 13.8 px |
| Rxh6 | 390 × 844 | 1,216 | 11.3 px |
| Rxc5 | 390 × 844 | 1,216 | 5.5 px |
| Rxc5 | 1280 × 840 | 1,216 | 13.1 px |
| Rxg5 at normal speed | 390 × 844 | 1,216 | 9.3 px |
| Rxc5 Festival detail | 390 × 844 | 1,832 | 3.3 px |

In the first wide-board Rxg5 trial the giant penny turned nearly edge on. Turning the die toward the seat more than doubled its smallest visible area during the reveal, from 465 to 950 square CSS pixels on the phone. The sideways arc leaves room for the bishop’s head.

Across 9,128 sampled views no visible part of either performer or the props crossed the screen edge or the live caption. The money was visible in all 5,768 samples during the coin runs from .248 to .433 and .485 to .677. The smallest areas were 274 square CSS pixels in close-up and 29 on the wide board, rounded to the nearest whole pixel. Both expression meshes were fully visible in all 50 ordinary close-ups at .560.

The evidence includes 200 phone screenshots, 16 Gallery sheets of 12 frames each and two films in both silent and scored editions. The smallest margins in the sheets and films were 8.16% and 7.90% of the frame, respectively.

## Replaying and remixing

Run from the project root. [Checks](check.sh) run the focused suites, then strict TypeScript. `DENSE=1` adds the two longer mesh sweeps. The [live review](evidence.sh) opens the local game in Chromium, renders the [Gallery](gallery.sh) and writes stills to `screens/`, films to `clips/` and measurements to `.cache/`. It uses the production registrations. FFmpeg and ffprobe handle the 30 fps clips and stereo audio.

```bash
d=work/ru-refund
DENSE=1 bash "$d/check.sh"
MIX=1 bash "$d/evidence.sh"
```

To [remix the two existing reels](scored.mjs) after editing the score, keep their silent originals under `clips/` and run the following.

```bash
d=work/ru-refund
mkdir -p "$d/.cache"
TMPDIR="$PWD/$d/.cache" node --import tsx "$d/scored.mjs"
```

The mixer reads each reel’s exact frame count, including the still at the end. It verifies the three catches, the gong and both ear covers against the same clock used to draw the frames. It writes `clips/scored-modern.mp4` in slow motion and `clips/scored-festival.mp4` at normal speed.

See `screens/live-reply-line3-court-b-regular-phone-354.png` and `screens/live-reply-line3-court-b-regular-phone-560.png` for the collector’s bargain and its cost. The [live script](live.mjs) uses the game’s dialogue selection, including avoidance of recently heard replies. The `line3` filename records the requested reading. The actual exchange can change between seats.
