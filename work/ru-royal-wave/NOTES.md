# Дублёрша · The understudy

Королева показывает, как надо махать публике. Пешка подглядывает, повторяет движение в точности и вдруг расправляет алую перчатку величиной с себя. На ладони золотая корона. Королева вздрагивает и делает реверанс. Пешка ещё машет.

In the [first P×Q take](index.ts), a courtly lesson in how to wave goodbye ends with the teacher leaving. The little fan came prepared. The [giant foam glove](props.ts) has a three-point gold crown on each face and an ivory cuff fixed to the moving palm. The fingers spread as the cuff fills. The pawn is still waving after the queen leaves.

## Drafts

The original moves put a long pause between the waves. At .45 the hands were down on both sides. See `screens/before-modern-phone-43.png`. The first revision had the two actors synchronize their wrists and then let the fan break the pattern. The thumb brushed the pawn’s hair. In the next pass the pupil held the arm farther out and the plush queen cleared her hair before lifting her hand. In the first live trial a neighbouring king on e3 hid 37% of the pawn’s waving hand. A small hop gets the hand over the crown. The second bounce of the festival pawn keeps the sleeve visible under the big glove. In the fast replay, keeping the foam thick around the wrist as the fingers fold cleared a glimpse of bare knuckles through the red palm.

The sketch and animation chapters of Joe Randazzo’s *Funny on Purpose* informed the short setup and the queen’s glance at the pupil. Scott Dikkers’s *How to Write Funny Characters* suggested a student who sincerely admires the teacher, right up to replacing her. I used hyperbole and irony from *How to Write Funny* to tell the story with the two sizes of wave. The [existing exchanges](../ru-six-voices/six.ts) and earlier numbered readings remain intact.

## Action clock

| Fraction | Movement |
| --- | --- |
| .193 | The queen flicks her wrist. The pawn studies the hand. |
| .305 and .361 | The matching wrists tilt one way, then the other. |
| .411 | The pawn drops into a crouch. |
| .490 | The foam hand opens. The queen springs back. |
| .554 | The hand sweeps out. |
| .621 | The queen reaches the bottom of the curtsy. |
| .744 | The queen is gone. |
| .795 | The pawn lands and gives the crowd one last look. |
| .889 | The glove has folded away. |

The move keeps its title, `pxq` clip and `pq` pair. The queen is full size at .500. The actors choose the same screen-side hand even when the pawn changes direction. Without a camera side, the seed or supplied prop side selects the hand. On promotion the foam glove finishes a little early, giving the pawn time to change its costume. Reduced motion skips both performances. The second and third takes still have their own props.

## Review

Run `bash work/ru-royal-wave/proof.sh` from the project root. Set `FILM=1` to include the three silent films using FFmpeg. The rehearsal [Vite transform](rehearse.mjs) used before integration is opt-in with `PREVIEW=1`. The default checks use the integrated registry. Browser reviews use loopback, software WebGL in Chromium and emulated touch. The local `screens/`, Vite caches and `.cache/` directories are ignored.

The focused type check and 39 tests passed, including [two tests](understudy.test.ts) for the synchronized wrists, capture and promotion clocks, exact cuff placement, seeking, both draw orders, synthetic portraits, alternate takes and reduced motion. The [geometry review](measure.ts), adapted from [the queue](../ru-queue/measure.ts), sampled 25,728 paired poses with seven neighbours and 6,432 on an open board. No unrelated pair shared over two vertex cells on the 60-cell grid per square. No sampled portrait intrusion exceeded .002 square. The cuff over its own wrist, fitted sleeves and each portrait over its own head are allowed. This is a sampling check and may miss contacts between vertices or frames.

The [viewer review](review.mjs) rendered 17 sheets and 3 movies, 375 frames altogether. The closest sampled edge was 7.47% of the relevant canvas dimension. See `screens/final-medieval-phone-43.png` for the matched wave and the glove, and `screens/final-festival-phonephotoreversemovie-43.mp4` for a reverse angle with portraits.

The [board review](live.mjs), adapted from [the payroll check](../ru-payroll/sight.mjs), used the game's capture selection and [triangle masks](../critic-sight/masks.js). Two 32-piece openings end with e5xd6 and e4xd3. The third is 10.exd3 with 29 pieces and the king on e3. Each view includes all four styles, both seats and synthetic portraits on and off. The full-board row below covers e5xd6 alone. Hand samples cover .276 to .361 and the foam samples .490 to .736.

| View | Frames | Minimum edge clearance | Smallest visible foam area |
| --- | ---: | ---: | ---: |
| 390 × 844 | 816 | 35.2 px | 852.8 CSS px² |
| 1280 × 840 | 816 | 84.0 px | 4,234.1 CSS px² |
| 390 × 844, zoom off | 272 | 67.0 px | 336.0 CSS px² |

Both gestures retained all their measured pixels in these samples. No captions or frame edges crossed the acts. The medieval pawn’s head was partly obscured by the king and glove at .490 in the crowded game, with 85% of its projected head pixels still visible. Check `screens/live-phone-festival-dense-pq-b-ru-621.png` for the tightest festival scene. Physical phones, real user photos, speaker playback and every possible board position were outside this review.
