# Повышение · A raise

Пешка на приёме у короля.

— Государь, я двадцать лет на одном месте. Нельзя ли мне повышение?

Король достал ножной насос. Качнул раз, другой.

— Достаточно?

— Ещё немножко, ваше величество!

Король выдернул шланг. Пешка со свистом пролетела над троном.

— А прибавка к жалованью?!

— Прибавка полагается тому, кто занимает это место.

И король встал на её клетку.

---

A pawn gets an audience with the king.

“Twenty years on the same square, Sire. How about a raise?”

The king gets out a foot pump. One stroke. Two.

“High enough?”

“Just a little more, Your Majesty!”

The king pulls out the hose. The pawn whistles over the throne.

“What about the money?”

“That goes with the position.”

The king steps onto the pawn’s square.

---

The anecdote gives the [actors](index.ts) their motives. The sketch plays in silence if the sound and captions are off. The library title stays **I dub thee** and the clip stays `kxp-encore`. Each set keeps all [three original exchanges](../encore-writing/index.ts) plus [the shared line about steering and one reading for the set](../ru-entracte-royals/royals.ts).

## Playing the scene

The [action marks](marks.ts) drive the actors and [props](props.ts). The second column gives the fraction of the [slowed replay](../choreography/timing.ts) that has elapsed.

| Action | Slow | On screen |
| --- | --- | --- |
| .163 | .104 | The pawn bows. The bellows open under the king. |
| .252 | .168 | First stamp. The pawn points up for more. |
| .352 | .255 | Second stamp. His feet start to leave the board. |
| .431 | .354 | Third stamp. The king stays down to reach the valve. |
| .465 | .416 | A gold star pops out of the blue tunic. |
| .500 | .500 | In the poster the pawn has his oath hand up. The king already has hold of the hose. |
| .526 | .564 | The king pulls the fitting out. |
| .583 | .667 | The pawn steers with his nose. His hands try to catch up. |
| .657 | .754 | He banks back at the crown. The king covers his ears. |
| .723 | .813 | One last squeak as the pawn dwindles into the distance. |
| .795 | .867 | The king takes the vacant square. |
| .845 | .901 | He raises an admonishing finger. |
| .903 | .939 | A hiccup. Now the king squeaks too. |

The king’s plinth closes the bellows against the lower plate. The three strokes inflate the jacket independently of the pawn’s overall scale. His torso stretches up through the collar while the gold braid spreads and the medal comes forward. The near wrist compensates for the king’s rotation, height and proportions. As he withdraws it the hose bends away from the sleeve. Both ends of its mesh follow the fittings on every seek. Looking straight down a file used to put the hose behind the king. The hose now bows toward the near hand in that view, straightening as he pulls it taut. Three streaks of escaping air issue from the same socket. The whole sequence uses seven meshes. All seven appear together only while the air begins to escape and the hose is still recoiling.

On a diagonal the king stops 1.224 squares short. He turns further toward the audience as he springs between the two flanking pieces. The tall felt king stretches up to draw in the wide rim of his base. A shorter first bank on a file or rank keeps the pawn’s fingers inside the board view at h5. The [live camera](framing.ts) starts low enough for the pump, lifts with the pawn and comes down for the hiccup. Reduced motion omits the act and its props.

## Review

The [four legal games](reply.ts) keep 31 pieces on the board until the second capture. Black takes on g6 and White on h5, e3 and f3. The games cover two diagonals, one rank and one file. The final seeds also select the encore in isolation so the [phone review](live.mjs) can switch between seats, zoom levels, languages and portraits.

The ten [regression tests](inflation.test.ts) passed alongside 22 related tests. Strict TypeScript checks passed. The tests include undo and redo, the five readings, seeded variation, both clocks, reduced motion, a change of seats and reverse sampling. They measure the pump height against the actual plinth. The hose checks average the vertices around each end, compare the upper end with the metal fitting and check the gap to the glove. They also check that the fitting starts in the air outlet and leaves it after the pull.

The [geometry sweep](measure.ts) sampled 291 poses in each of 128 rank casts, 128 diagonal casts and 32 file casts. Across 83,808 samples, no unexpected pairing occupied more than two common vertex cells at 60 cells per square. The portrait test found no penetration over .002 squares. This screen can miss contacts between vertices or between frames.

At the tightest diagonal crossing, the first version of the felt king’s jump put the plinth .028 squares into a bystander. The new test projects the triangles of each flank and the base toward one another on a .007-square grid. It measures 43 poses from both seats and two headings. The narrowest sampled gap in 344 comparisons was .0123 squares.

The [view checks](visibility.mjs) sampled 5,760 frames across the four 390 × 844 phone games with both zoom settings and both seats. Portraits and ordinary faces alternated across the four styles. A closer sweep of the crowded e3 diagonal, a normal-speed h5 game and a desktop pass along the f-file brought the count to 10,840. No sampled actor or prop was cropped or covered by a caption. Neither face lost any visible area in the 50 regular poster close-ups. At h5 with zoom off a hand initially went 2.7 CSS pixels beyond the edge. The revised turn left 4.3 pixels at the tightest sampled point there. Other positions can give different sightlines.

The review compares the depth of each prop with the performers and surrounding pieces at each pixel. The table gives the smallest visible areas in square CSS pixels during the indicated beats.

| Prop | Action interval | Close-up | Board |
| --- | --- | --- | --- |
| Bellows | .163–.333 | 184.6 | 17.2 |
| Hose | .338–.431 | 55.9 | 14.1 |
| Star | .460–.540 | 252.2 | 38.4 |
| Jacket | .550–.622 | 440.9 | 140.5 |

The [gallery review](review.mjs) covers 16 sheets of 12 frames each. The narrowest measured vertex margin was 8.7% of the frame dimension. The two [scored films](scored.mjs) are `clips/scored-modern.mp4` at the slower speed and `clips/scored-festival.mp4` at normal speed. They contain 70 and 29 frames respectively. The smallest margin across the 99 frames was 8.0%. The [score](../ru-pair-foley/second.ts) gives the hiccup a miniature version of the pump stroke. All eleven onsets in each film were checked against the original mix after decoding the stereo track. The lowest correlation was .9779.

## Rehearsal

Run from the repository root. The [review setup](insert.mjs) uses the installed hooks when available. Omit `SWEEP` for the shorter test and type check. Screenshots, frame data, movies and build caches stay in ignored directories here.

```bash
d=work/ru-inflation
SWEEP=1 bash "$d/verify.sh"
bash "$d/evidence.sh"
FILM=1 MIX=1 bash "$d/gallery.sh"
```

For the e3 close-up with both portraits and the shared line about steering, use the same action mark from both seats.

```bash
GAME=centre STYLE=festival MARKS=.5 PHOTO=1 SHOTS=1 node work/ru-inflation/live.mjs
```
