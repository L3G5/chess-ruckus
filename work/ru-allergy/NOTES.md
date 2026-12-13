# Ресничка · Allergic to royalty

— Ваше Величество, у вас на щеке ресничка.
— Сдуйте, батюшка.

Слон наклонился, а под носом у него роза. А-а-а… Обошлось. Королева опять подставила щёчку. Апчхи!

Висит в воздухе роза. Выше, вверх ногами, королева. Слон поймал розу, хотел вернуть. А-а-а…

Роза пригнулась сама.

The Queen wants one eyelash blown away. The bishop leans in over her rose. A delicate sniff, a long pause and an enormous sigh of relief. She offers her cheek again. One sneeze later, the entire Queen is overhead and the rose is exactly where she left it. The bishop catches the flower and offers it back. Another intake of breath. This time the rose ducks.

That is the rehearsal story. The live act keeps the name and id `bxq-encore`, the [original dialogue](../encore-writing/index.ts), the [Russian and English readings](../ru-entracte-towers/towers.ts) and the speaker order. The lash stays in the dialogue. On a phone the single red bloom makes it easy to see what stayed put. It also gives the Queen a reason to ask about the roses and the bishop a reason to sniff again.

## Beats

The action clock drives the poses, the props and the [sound cues](../ru-pair-foley/second.ts). The second column uses the [slow clock](../choreography/timing.ts).

| Action | Elapsed | Business |
| --- | --- | --- |
| .219 | .143 | The Queen presents the rose with a flourish. |
| .304 | .210 | A careful sniff. Both pairs of eyes close. |
| .389 | .296 | One finger up. A tremor. The Queen pulls back. |
| .448 | .383 | All clear. Both smile. |
| .490 | .475 | A much deeper breath. |
| .514 | .535 | The bishop folds in half. |
| .541 | .596 | The gust lifts the Queen off her square. |
| .611 | .704 | The [Gallery poster](../../src/library/pace.ts) catches her upside down. |
| .690 | .785 | The bishop catches the stem. |
| .746 | .831 | The Queen has gone. |
| .795 | .867 | The bishop lands and offers the flower back. |
| .846 | .902 | A familiar sound. |
| .887 | .929 | The bloom ducks and the leaves fold up. |

## Staging

- [The actors](index.ts) use the hands away from the camera to frame the rose between their faces. The height of the flip and the tension in the two faces vary with the seed. The Queen turns towards the audience as she rolls around her waist. The head tips back towards the camera during the inversion. The bishop’s base stays on the capture square during the last sniff.
- [The rose](rose.ts) has twelve cupped petals in three staggered rings. Dark recesses and bright rolled edges lead to a spiral at the centre. The flower is one mesh. A short rigid stem, a bending stalk and two folding leaves make four more. [A curl and two wind trails](wind.ts) use the remaining two meshes.
- [The grip](props.ts) follows the Queen's actual fingers. From .526 to .660 the stem keeps the same horizontal position while the head nods. The first rehearsal let the rose follow the Queen's foot as she flipped. Subtracting that motion from the mark fixed it. The bishop's palm completes the catch. The rose stays on the bishop's track so that seeking into the ending works even after the Queen has disappeared.
- [The camera](framing.ts) shares the overhead room used by [Flying lesson](../ru-flying-lesson/framing.ts). Before that change the Festival Queen's base left the phone view by up to 23 pixels. In the close-up of Bxe4 the bishop on e5 also hid the bottom of the stem in 14 of 40 Festival samples. Checking the midpoint in the [director](../../src/art/show.ts) lets that one neighbour lean aside.

## Checks

The eleven [scene tests](allergy.test.ts) check the false alarm, timing on all seven diagonals, grips, handoff continuity, direct seeks, reversed drawing order, all four sets with and without portraits, reduced motion, dialogue, spectator and landing. The two [legal lines](reply.ts) begin from the standard position. Bxe5 Bxe4 and Bxd1 Bxd8 put the second bishop capture of a queen in the centre or on the back rank. Undo and redo retain the encore.

The [live review](live.mjs) measured visible triangles against the frame and the speech balloon in English and Russian. Each game covered four sets, both seats, with and without photos, and zoom both on and off. No sampled frame was cropped or crossed by the caption. Every sampled bloom remained visible. In all 24 close-ups at the poster pose without portraits, both expressions retained their full visible area.

| Capture | Pieces | Viewport | Samples | Smallest margin | Spectator samples |
| --- | --- | --- | --- | --- | --- |
| Black Bxe4 | 31 | 390 × 844 | 1,056 | 14.4 px | 264 |
| White Bxd8 | 31 | 390 × 844 | 1,056 | 11.4 px | 264 |
| White Bxd2 | 28 | 1280 × 840 | 1,056 | 41.0 px | 330 |

All 858 spectator samples cleared the actors, their portraits and the props. Separate close-up measurements found part of the stem in all 480 handoff and reaction samples. The wind appeared in 144 close-ups during the sneeze. On the phones it occupied at least 145 square CSS pixels.

The [Gallery rehearsal](review.mjs) made 16 sheets of 12 poses each and two silent 30 fps films. The smallest margin across the 192 stills and 105 film frames was 8.39% of the frame dimension. The films are `clips/final-modern-detailmovie-43.mp4` and `clips/final-festival-desktopquickmovie-44.mp4`. The former plays in slow motion and the latter in ordinary time.

The local screen sequence `screens/live-reply-line3-festival-b-regular-phone-{304,389,541,611,690,887}.png` runs from the first sniff to the final duck. For the lash reading see `screens/live-reply-line3-court-w-regular-phone-611.png`. The back-rank shot in `screens/live-edge-festival-w-portrait-phone-611.png` uses synthetic faces. The scene runs without speech as well. The local browser blocks external requests.

The [geometry probe](measure.ts) used the [same rigs](fixture.ts) with twelve neighbours on a short diagonal, then with an open board. At 213 poses each, the four casts, two seats, two angles, portrait settings and seeds 41–44 gave 54,528 samples. No unexpected contacts were flagged. The probe flags more than two shared vertex cells at 60 cells per square, a portrait intersection deeper than .002 squares or a point more than .001 squares below the floor. It resamples a shrinking Queen at finer resolution. It allows the costume joints, the hands gripping the stem, the connected parts of the rose and the bishop's clasp at rest. These sampled checks do not cover every triangle, seed or manual camera orbit.

A separate sweep followed the approach on diagonals two through seven squares long. In the first two-square pass a neighbour brushed the brass base at .104 in the Medieval and Modern sets. Lifting the base by an extra .137 squares during the crowded approach cleared the crossing. The revised entrance passed 5,184 samples across those six routes and 6,528 more at intervals of .002 on the two-square route with the human casts.

## Reproduction

Run from the project root. The eleven scene tests and 24 shared prop, dialogue, camera and Foley tests passed together, as did strict TypeScript. The [rehearsal loader](insert.mjs) leaves the installed hooks unchanged. The browser checks use the local game and an emulated viewport. The optional film step uses ffmpeg. Captures, drafts, caches and films stay in this directory and are ignored.

```sh
d=work/ru-allergy
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/allergy.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-pair-foley/score.test.ts work/ru-angle/camera.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
marks=$(node -e 'console.log(Array.from({length:27},(_,i)=>((16+i*8)/1000).toFixed(3)).join(" "))')
for n in 2 3 4 5 6 7
do
  SQUARES="$n" MARKS="$marks" node --import tsx "$d/measure.ts"
done
marks=$(node -e 'console.log(Array.from({length:102},(_,i)=>((26+i*2)/1000).toFixed(3)).join(" "))')
for style in medieval modern
do
  SQUARES=2 STYLE="$style" DENSE=1 MARKS="$marks" node --import tsx "$d/measure.ts"
done
FILM=1 bash "$d/gallery.sh"
LINE=3 node "$d/live.mjs"
GAME=edge PHOTO=1 MARKS=.219,.304,.389,.541,.611,.69,.887 node "$d/live.mjs"
GAME=dense-bq DESKTOP=1 WIDE=1 MARKS=.304,.541,.611,.887 node "$d/live.mjs"
```

`LINE` selects a draw from the five clean exchanges. The director remembers recent lines, so a later set may receive a different exchange from the same draw. To inspect the shared lash reading in isolation, run `STYLE=festival SHOTS=1 LINE=3 node "$d/live.mjs"`. For a quick geometry summary use `node "$d/report.mjs"` after a sweep.
