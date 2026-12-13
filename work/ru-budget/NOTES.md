# Королевский бюджет · The royal budget

После заседания казначейства царь попросил царицу дать концерт. Вынул из рукава копейку и положил на рояль.

— Батюшка, на эти деньги я тебе разве что паузу сыграю.

— Ты хоть одну нотку возьми. Как же я узнаю, когда пауза началась?

Царица ударила по клавише. Царь дёрнул за ниточку, копейка и прыгнула обратно в рукав. Царица хлопнула крышкой.

— А деньги?

— По окончании концерта, голубушка.

Царь сложил ладошки, подложил под щёку и захрапел.

## English adaptation

After a long day at the Treasury, the King asks the Queen for a concert. He fishes a penny out of his sleeve and lays it on the piano.

“For that, my dear, you can have a rest.”

“Just one note, darling. How else will I know when the rest starts?”

She strikes a key. He gives the thread a tug and the penny flies back up his sleeve. She slams the piano shut.

“What about my fee?”

“Payable at the end of the concert.”

The King folds his hands under his cheek and starts to snore.

## The second King × Queen capture

The anecdote above is an original rehearsal story. The [acting](index.ts) works with sound and captions off. The clip keeps the ID `kxq-encore`, title **The royal budget**, [three regular exchanges and optional button joke](../encore-writing/index.ts) and [two additional readings for each set](../ru-entracte-royals/royals.ts). All four sets have the travel money exchange. Court and Festival share the fiddler, Medieval gets the map, and Modern gets the voice note.

| Action time | Business |
| --- | --- |
| .163 | A scarlet toy upright lands on four little brass feet. |
| .207 | The cover flips up. The Queen bows. |
| .251 | The King flicks up a penny. There are two buttonholes below the stamped crown. |
| .343 | He gives her the downbeat with his free hand. |
| .382 | One finger, one white key. |
| .455 | The note hangs above the open piano. The [poster](../../src/library/pace.ts) shows this pose at .396 on the slow clock. |
| .481 | A twitch of the King’s wrist. |
| .551 | He has his penny back. She has almost got the note back. |
| .596 | The Queen snaps the cover shut. It rebounds once. |
| .667 | She tosses her head and turns on her heel. |
| .795 | The King lands on her square. |
| .868 | He takes his rest. His shoulders rise on a single snore. |

The [piano, penny and note](props.ts) use five meshes. The case, fixed keys and pedals form a single piece. The fallboard rotates around its back edge. The moving key drops .019 squares under the regular Queen’s finger. A promoted pianist may have a longer finger. In the Kxd8 game the same key travels about .033 squares in Medieval to accommodate it. The Queen reaches for both in the frame of the keyboard, correcting for her yaw, height and the different glove proportions. The [piano sound](../ru-pair-foley/second.ts) begins on the key stroke and lasts until the fallboard hits, even when the captions lengthen the performance.

The penny springs from the King’s near glove. It travels above the keys and snaps back to that same moving hand. Its thread is invisible. The broad felt beard and two occupied corners on a diagonal constrain the return arc. The turquoise eighth note lifts away from the coin, then curls back through the gap between the sleeve and the cover. The King folds both hands before he nods off. The seed changes the height of the Queen’s spring, her flourish and the tilt of his sleepy head.

Both actors step back on a file or rank to make room for the keyboard. A diagonal already has enough space. The Queen stays at full size through .635 and shrinks monotonically to zero at .749. The [close-up](framing.ts) keeps the audience on the original side, swings toward the front of the piano and lifts as the King crosses the two corners. Reduced motion omits the act and its props.

## Legal positions

The four [openings](reply.ts) start in standard chess. Before the last move there are 30 pieces on the board. The missing pieces are the first Queen and the Bishop taken on the way to promotion. The King captures the original Queen first and then the promoted Queen. The final seeds also select this performance when replaying just the last position.

The three White games share the line 1. e4 e5 2. d4 Qf6 3. d5 Qf3 4. b3 Qe2+ 5. Kxe2 c5 6. Bd2 c4 7. Qc1 c3 8. h3 cxd2 9. h4 d1=Q+.

| View | Continuation | Last seed |
| --- | --- | --- |
| Rank | 10. Ke3 Qd3+ 11. Kxd3 | 43 |
| File | 10. Ke3 Qe2+ 11. Kxe2 | 45 |
| White diagonal | 10. Kxd1 | 53 |
| Black diagonal | 1. a3 followed by the White diagonal line with the ranks reversed and colours exchanged, ending 10... Kxd8 | 47 |

## Verification

The [regression tests](budget.test.ts) cover the text, legal play, undo and redo, both clocks, reduced motion, the landing, and state after reversing draw order and seeking with one or two portraits. They compare the lowest vertex of the playing hand with the depressed key and closed lid, measure the copper against the actual glove and check that the key’s sound ends at the fallboard cue.

The [geometry probe](measure.ts) adds stationary neighbours to the pair. It flags more than two common vertex cells at 60 cells per square, portrait intrusion over .002 squares, or a vertex more than .001 squares below the board. Seams in the piano, the glove holding the money and the Queen’s contact with the key and cover are intentional. The probe checks the penny separately against the instrument and note. Sampling can miss an intersection between vertices or between successive times.

All ten scene tests and 22 associated tests passed, along with strict TypeScript checks. The first geometry pass sampled 327 instants with and without portraits in both seats and at two angles for each set. The rank, file and diagonal together contributed 31,392 samples. There were no flags. An earlier rehearsal caught a sleeve passing through the lid and the coin crossing a portrait. Raising the wrist outside the hinge and curving the penny past the broadest beard fixed both.

A second pass checked four seeds at 93 instants in each view, including both promoted performers in the human casts on the diagonal. It caught a mitten brushing the felt King’s beard on the way down at .950. The mittens now drop a little before he unfolds his arms. The new regression test covers that interval. The 35,712 samples in the expanded pass were clear after the two affected Festival views were checked again.

### Gallery

The [Gallery review](review.mjs) saved 16 sheets covering 192 stills at phone and desktop sizes, including the opposite seat and stand-in photos. The tightest sampled frame margin was 11.30%. The [mix check](scored.mjs) pairs the 30 fps films with the game’s stereo mix. The lowest correlation in 44 comparisons of the decoded AAC with the first 70 ms at each cue was .9947.

| Local file | Playback | Frames | Smallest margin |
| --- | --- | --- | --- |
| `clips/scored-court.mp4` | Slow | 70 | 8.64% |
| `clips/scored-medieval.mp4` | Slow | 70 | 8.48% |
| `clips/scored-modern.mp4` | Slow | 70 | 8.59% |
| `clips/scored-festival.mp4` | Ordinary | 29 | 11.98% |

### Live board

The [browser pass](live.mjs) uses the game camera, the actual rendered meshes, the surrounding pieces and the caption bounds. The [visibility report](visibility.mjs) checks 10,208 frames across both seats, with and without close-ups. All four positions ran on a 390 × 844 touch screen. A second pass checked Black’s diagonal on a 1280 × 840 desktop. Additional runs covered the file in Festival at shorter intervals and the rank at ordinary speed. The 214 saved screens include all five clean Modern exchanges in English and Russian.

No sampled actor or prop touched a screen edge or caption. The smallest measured margin was 7.9 CSS pixels on desktop and 8.8 on the phone. In 50 regular close-ups, both expressions had all their visible pixels at .455, as did the King at .868. The stills `screens/live-rank-line0-modern-b-regular-phone-455.png` and `screens/live-rank-line0-modern-b-regular-phone-868.png` show the two halves of this exchange.

The table gives the smallest visible area in square CSS pixels. A wide file view can show just the end of the piano. The automatic close-up shows the keyboard. Other positions can have different sightlines.

| Part | Action times | Close-up | Wide |
| --- | --- | --- | --- |
| Piano | .163–.607 | 1070.7 | 56.2 |
| Penny | .298–.551 | 205.5 | 26.3 |
| Note | .433–.515 | 384.3 | 51.1 |
| Closed cover | .596–.621 | 784.6 | 41.4 |

### Repeat the checks

Run from the project root with FFmpeg and the game’s development dependencies. The [Vite rehearsal plugin](insert.mjs) keeps the game’s production imports when present. Output stays in ignored folders under `work/ru-budget`.

```sh
d=work/ru-budget
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache"
SWEEP=1 bash "$d/verify.sh"
DENSE=1 FOCUS=1 node --import tsx "$d/measure.ts"
DENSE=1 FOCUS=1 FILE=1 node --import tsx "$d/measure.ts"
DENSE=1 FOCUS=1 DIAGONAL=1 PROMOTED=1 node --import tsx "$d/measure.ts"
FILM=1 MIX=1 bash "$d/gallery.sh"
bash "$d/evidence.sh"
```
