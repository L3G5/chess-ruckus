# Прятки · Hide and seek

Король жмурится, слон лезет под письменный стол.

— Тише, ваше величество, вы же ещё считаете!

— А вы, батюшка, подвиньтесь.

— Вы же водите!

— Водим. А если жена спросит, нас здесь нет.

---

The king shuts his eyes. The bishop crawls under the royal desk.

“Shh, Your Majesty. You’re still counting.”

“Budge up, Father.”

“But you’re it!”

“We are. And if the queen asks, we aren’t here.”

This little exchange is for the actors. The performance works in silence. The bishop has a secret he simply has to share. The king wants that hiding place for himself.

The catalogue keeps `kxb-encore` and its title. The [original lines](../encore-writing/index.ts) cover whispering, peeking and getting other people to count. [The extra lines](../ru-entracte-royals/royals.ts) give both actors a reason to duck under the same desk. The court and festival actors are dodging tomatoes, the medieval bishop plays dead and the modern bishop broadcasts from under the royal stationery.

## Performance

The first column uses the [action marks](marks.ts). The second gives elapsed time on the [slowed replay](../choreography/timing.ts).

| Action | Slow | On screen |
| --- | --- | --- |
| .155 | .099 | Both hands go over the king’s eyes |
| .244 | .162 | First solemn nod. The bishop looks for cover |
| .313 | .218 | The desk lands on its four feet |
| .352 | .255 | Second nod. Down comes the velvet blind |
| .393 | .301 | The desk itself gives a guilty little jump |
| .451 | .388 | The bishop opens the blind to whisper to the front row |
| .498 | .495 | One royal palm comes off. The gallery holds this frame |
| .539 | .592 | As the bishop turns round the palm goes straight back |
| .593 | .681 | The king peeks again. They catch each other |
| .641 | .738 | The blind slams down |
| .694 | .788 | The desk springs up to let the king in |
| .795 | .867 | The king and the desk land together |
| .873 | .920 | The king opens the blind to demand silence |

The [performers](index.ts) use their own rigs and hand shapes. The wrists lead the hands forward on the way up to clear the raised portrait mounts. The bishop stays at full size through the second peek. He shrinks under the closed blind and leaves the stage at .686. The king has a longer run from a crowded diagonal.

Four [meshes](props.ts) make the travelling desk. The rigid top carries a green writing pad, a sealed letter, a brass-rimmed inkwell and a feather. The legs telescope underneath. The pleated blind and its gold tassel move independently. The blind tucks in at both ends so it can pass the two neighbours on a diagonal. The king owns the desk throughout, with the bishop providing the exact square until the king starts his jump. Seeking backwards or drawing the bishop first gives the same result.

The [camera](framing.ts) keeps the same side of the move as the original close-up. The long edge of the desk stays within .124 radians of facing the lens, so a camera looking down the file can see the king’s hand instead of the back of the desk. The lens rises for the jump. The [score](../ru-pair-foley/second.ts) uses the same action marks for the three sets of footfalls, both glove sounds and the two peeks.

## Rehearsal

Run from the project root. The [local preview](insert.mjs) leaves production registrations intact. The scripts keep captures, videos, measurements and caches in ignored subfolders here. Omit `SWEEP` for a quick regression run.

```bash
d=work/ru-counting
SWEEP=1 bash "$d/verify.sh"
bash "$d/evidence.sh"
FILM=1 MIX=1 bash "$d/gallery.sh"
```

Use `SHOTS` to revisit a single moment. This renders both seats with portraits.

```bash
GAME=file STYLE=festival SHOTS=1 PHOTO=1 MARKS=.498 node work/ru-counting/live.mjs
```

## Review

The [eight scene tests](counting.test.ts) passed alongside 22 related tests. Strict TypeScript checks passed. The tests cover the scripts, draw order, seeking, portraits, reduced motion, landing, seeded gestures, the two camera sides and the score.

The [legal games](reply.ts) give White a rank, a file and a diagonal into e2. Black takes on e7 along the opposite diagonal. All 31 surviving actors are on the board before the second king takes bishop performance. Undo and redo preserve the selected take.

The [gallery](review.mjs) rendered 192 frames across the four sets, regular faces and portraits, ordinary and enlarged views on phones and desktop. The smallest edge margin was 6.16% of the frame dimension. The [scored clips](scored.mjs) in `clips/scored-{court,medieval,modern,festival}.mp4` keep at least 7.21% over 239 frames. The festival clip uses ordinary speed and the other three are slowed. Matching the first 70 ms of seven cues in each decoded film gave a minimum correlation of .9939 with the original stereo audio. The mix peaked at .2849 on the slower takes and .2695 at ordinary speed.

The [live review](live.mjs) covered 9,944 samples across the four packed games on a 390 × 844 phone, a 1280 × 840 desktop, both seats, both zoom settings and all four sets with ordinary faces and portraits. This includes passes sampling the rank at ordinary speed and the file in finer time steps. The [combined result](visibility.mjs) showed no actor or prop cut off at the frame or covered by dialogue. Of the visible face left by the king’s own hands, 100% stayed in view on both peeks across 50 ordinary close-ups. The bishop retained at least 88.4% at the gallery mark and 86.4% in the second exchange of looks. The king retained at least 96.6% in the final reveal. During the four key hiding and peeking intervals, the desk covered at least 7,658 square CSS pixels in close-up and 843 with zoom off.

On the file, the long edge of the desk originally hid the king from the seat behind the bishop. The sideways view resolved that. With zoom off, the placement of a speech bubble now accounts for both the feet of the desk and the top of its jump. The extra camera space persists until the table starts folding up. The review sampled both exchanged lines for all five modern readings, in English and Russian. Other games, angles, portrait crops and caption sizes can give different results.

The [mesh sweep](measure.ts) covered 58,176 poses. Each of 32 casts on a rank, 32 on a file and 128 on crowded diagonals was sampled at 303 action times. The extra seeds on the diagonals exercise variations in the jump and the two head tilts. The king turns his shoulders while bringing a finger to his lips to clear the nearest table leg. With the felt portrait costume he also draws back slightly on the second nod to clear a neighbour.

The measurements found no floor penetration, no unexpected contact above two shared vertex cells at 60 cells per square, and no portrait penetration above .002 squares. The tests check mesh vertices and sampled frames. Intersections inside a triangle or between those frames can escape this check.

A final 3,608-sample rerun of the felt set after the shoulder adjustment again found zero cropped pixels and zero pixels covered by dialogue. Both enlarged portrait sheets were rendered again with the adjusted gesture.
