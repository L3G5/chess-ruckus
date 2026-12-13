# Царские запонки · Royal dentist

На балу замолчал оркестр. Государь подозвал молодого гусара.

— Голубчик, свистните им с балкона.

Гусар свистнул. Из-под усов вылетел зуб с золотой коронкой и прямо на царский манжет. Дзынь!

Гусар вытянулся по стойке смирно. Государь полюбовался на рукав, протянул другой.

— Свистните ещё разок.

— Ваше величество, они уже играют!

— А запонка-то у меня одна.

## English adaptation

The orchestra stops halfway through the royal ball. The King beckons a young hussar over.

“Be a good chap and whistle down to the musicians.”

The hussar whistles. Out from under his moustache sails a tooth with a little gold crown. *Ping!* It lands on the King’s cuff.

The hussar snaps to attention. His Majesty admires his sleeve, then holds out the other one.

“Once more, if you please.”

“But Sire, they’re playing already!”

“Yes, and I’ve only got one cufflink.”

## On the board

This original anecdote is the rehearsal story for the second King × Knight capture, `kxn-encore`. The acting is wordless. The existing [lines](../encore-writing/index.ts) and [house readings](../ru-entracte-royals/royals.ts) remain available in both languages. Each set has five regular exchanges and an optional sixth about tax.

The hussar is proud of his trick. When the King thrusts out the other wrist, he promptly obliges. The mounted crowns stay on the King when the hussar salutes and spins away. The King shuts his eyes when he shows off the first cuff and steals a look at the second.

| Action | What to look for |
| --- | --- |
| .155 | A bare cuff. The Knight draws attention to his grin. |
| .279 | One whistle sends a tiny crowned tooth off his lip. |
| .337 | The first crown rolls towards the audience. Both heads tip up. |
| .408 | The tooth clicks onto the near wrist. The wrist dips under the weight. |
| .478 | His Majesty offers the other sleeve. The Knight takes a shorter breath. |
| .519 | The second whistle starts a quicker flight. |
| .578 | The second crown hangs above the empty cuff. The [Gallery poster](../../src/library/pace.ts) uses .660 on the slow clock. |
| .628 | The second cuff clicks into place. |
| .709 | A salute and a spin. |
| .795 | The King lands on the Knight’s square. |
| .858 and .916 | Both cuffs go up. A little star catches the light on each in turn. |

## Staging

- The [actors](index.ts) choose the hands nearest and furthest from the opening camera. The seed affects the hussar’s springs, the height of the King’s jump and the tilt of their heads. Carved knights can bring a portrait around to the front. The human faces follow each flying crown with their eyes.
- The [jewellery](props.ts) uses a curved tooth profile with a dark enamel edge, a three-point crown, and a red stone. The two empty sleeves have gold trim and a single socket. Each tooth is small at the whistle, large at the top of its arc and the size of a cufflink on landing.
- The prop rig measures the lips from the posed head or portrait and the wrists from the actual gloves. The flying tooth and its mounted counterpart share a [strike time](marks.ts) and socket. The lead carries both mounted teeth after the partner has left. The rig draws at most six meshes at once.
- The Knight holds full size through .632, then shrinks monotonically to zero at .745. The King gives a bulky plinth room at two occupied diagonal corners and tucks the nearer arm during the jump. The [camera](framing.ts) stays in for both glints.
- A strictly side-on flight originally hid the crown on White’s view of Kxe2. Turning the enamel towards the seat and carrying the arc above the midpoint between the actors freed the Knight’s eyes. The original round sockets looked like targets, so the final cuffs have square corners, gold bands and space for the fingers above them.

## Legal positions

All four [openings](reply.ts) start from standard chess. The only missing piece before the second capture is the first Knight. The tests play every turn through the match engine and check undo and redo.

| Take | Opening in algebraic notation |
| --- | --- |
| Rank | 1. e3 Nc6 2. a3 Nd4 3. a4 Ne2 4. Kxe2 Nf6 5. d3 Ne4 6. b3 Nd2 7. Kxd2 |
| File | 1. e3 Nc6 2. a3 Nd4 3. a4 Ne2 4. Kxe2 Nf6 5. d3 Ne4 6. Ke1 Nc3 7. h3 Ne2 8. Kxe2 |
| White diagonal | 1. e3 Nc6 2. a3 Nd4 3. a4 Ne2 4. Kxe2 Nf6 5. d4 Ne4 6. h3 Nc5 7. b3 Nd3 8. Kxd3 |
| Black diagonal | 1. Nc3 e6 2. Nd5 a6 3. Ne7 Kxe7 4. Nf3 d5 5. Ne5 b6 6. Nc4 h6 7. Nd6 Kxd6 |

## Verification

The [tests](cufflink.test.ts) check both takes of the trick in each set and from each seat. They compare all sixteen elements of the world transform on either side of each handoff, within .00001. They sample the two playback clocks, the Foley, reduced motion, reversed draw order, rewinds and one or two portrait replacements.

The [geometry sweep](measure.ts) surrounds the pair with stationary neighbours. It compares occupied vertex bins at 60 bins per square, with a finer pass for the shrinking actor. It flags more than two shared bins, a cameo intrusion deeper than .002 squares or a vertex more than .001 below the board. Wrist mounting contact, prop seams and joints within each body are expected. This sampling can miss a collision between vertices or between sampled frames.

The final rank sweep covered 310 instants for each of 128 combinations of set, seed, camera side, angle and portrait setting. The original file and diagonal sweeps caught contact at the mouth and a few sleeve and hat overlaps. After adjusting the lip clearance and the wrist tuck, I repeated 83 instants on each of those lanes, including every flagged time. These 60,928 final poses produced no flags.

The [browser review](live.mjs) takes depth measurements using the game’s actual camera and mesh triangles on a 390 × 844 touch viewport and a 1280 × 840 desktop viewport. It exercises both seats, with and without automatic close-ups, using Russian and English captions. Portrait runs use stand-in faces. The [Gallery review](review.mjs) renders the action clock at the indicated instants and full films at 30 frames per second.

## Gallery and sound checks

The seven scene tests and 22 associated tests of props, scripts and Foley passed, along with the strict TypeScript check. All 192 stills on the 16 Gallery sheets kept the actors and props in frame. The closest edge was 2.94% away in the tall Festival portrait view.

| Local film | Playback | Frames | Smallest margin |
| --- | --- | --- | --- |
| `clips/scored-court.mp4` | Slow at 640 × 514 | 70 | 6.18% |
| `clips/scored-medieval.mp4` | Slow at 640 × 514 | 70 | 4.30% |
| `clips/scored-modern.mp4` | Slow at 640 × 514 | 70 | 4.31% |
| `clips/scored-festival.mp4` | Ordinary at 632 × 326 | 29 | 9.20% |

The [mix check](scored.mjs) locates all eleven [sound cues](../ru-pair-foley/second.ts) on each film’s clock, then compares the decoded AAC with the original stereo mix for the first 70 milliseconds of each cue. The lowest correlation over 44 checks was .9879.

## Live board checks

All four positions retained 31 pieces before the capture. In 9,728 samples, no dialogue covered the actors or their props and no moving mesh crossed a screen edge. The full phone run also exercised each of the five Modern exchanges in English and Russian. The [visibility report](visibility.mjs) reads these depth measurements. The browser saved 238 full-screen stills, plus six from an earlier rehearsal of the wide Festival view.

| Position | View | Samples | Least edge clearance in CSS pixels |
| --- | --- | ---: | ---: |
| Kxd2 | Phone | 1,344 | 24.9 |
| Kxe2 | Phone | 1,344 | 6.0 |
| Kxd3 | Phone | 1,344 | 24.6 |
| Kxd6 | Phone | 1,344 | 25.4 |
| Kxd6 | Desktop | 1,344 | 59.5 |
| Kxe2 | Festival phone with extra samples during each flight | 1,664 | 6.8 |
| Kxd2 | Phone without slow motion | 1,344 | 24.9 |

Each flight and each glint was checked in 100 close-ups and 100 wide views across these runs. At .337 and .578 the airborne tooth covered at least 836 and 886 square CSS pixels in the close-ups and 167 and 181 on the wide board. In close-ups without portraits the visible expressions were unobstructed at .578. The carved horse has a fixed face, so only the other three Knights have a separate expression mesh. Both royal glints land with the King’s expression fully visible.

There are two brief occlusions in Festival. In Black’s wide view of Kxe2, the King hides the far wrist just after the second click, from .628 to .643 in the denser samples. In White’s Kxd2, the tucked first cuff is almost entirely obscured during the landing at .795. Both decorated cuffs come back up for the final display. At the two glints, the selected link retained at least 143 square CSS pixels in the close-ups and 17 on the wide board.

## Repeat the review

From the project root with the game’s development dependencies and FFmpeg installed, run each command in sequence. The Vite [rehearsal plugin](insert.mjs) uses production hooks whenever present. Output stays in ignored folders under `work/ru-cufflink`.

```sh
d=work/ru-cufflink
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
bash "$d/verify.sh"
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 FOCUS=1 FILE=1 node --import tsx "$d/measure.ts"
DENSE=1 FOCUS=1 DIAGONAL=1 node --import tsx "$d/measure.ts"
FILM=1 MIX=1 bash "$d/gallery.sh"
bash "$d/evidence.sh"
```
