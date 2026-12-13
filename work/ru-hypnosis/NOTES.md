# Считаем в обратном порядке · Count backwards

«Доктор, не сплю третью ночь. Сосед так храпит, что стены дрожат». Слон вынимает часы. «Считаем от десяти. Десять…» Хр-р-р! Конь открывает глаза. Да это же сосед! Запускает в него подушкой. Слон подскакивает. Приземляется на подушку. Так ему гораздо удобнее.

Three nights without sleep. The neighbour's snoring shakes the walls. One appointment with a hypnotist and the knight finally gets a good look at the neighbour. He hurls his pillow at the culprit. The bishop gets a much better night's sleep.

The Russian premise is for the performers. The game keeps the name `Count backwards`, id `bxn-encore`, [three numbered exchanges](../encore-writing/index.ts), [additional readings](../ru-entracte-towers/towers.ts) and their original speaker order. The watch really does tell the time. The knight wants a ride home and winds up providing one. The bishop's second snore is loud enough to wake him up.

## Performance

The first column uses the action clock. The second uses elapsed time in [slow playback](../choreography/timing.ts).

| Action | Elapsed | Beat |
| --- | --- | --- |
| .212 | .138 | Tick. The knight follows the dial. |
| .311 | .216 | Tock. The bishop is following too. |
| .407 | .319 | Ten o'clock. Both sets of eyes close. The [Gallery poster](../../src/library/pace.ts) holds here. |
| .473 | .434 | One noisy breath. The knight opens his eyes. |
| .498 | .495 | He pulls the pillow back. |
| .533 | .580 | The knight throws it. The bishop jumps. |
| .610 | .703 | The pillow slides underneath. |
| .626 | .722 | The plinth squashes the pillow. Two feathers escape. |
| .707 | .799 | The bishop rides it in his sleep. |
| .728 | .817 | The knight has gone. |
| .795 | .867 | The bishop lands. |
| .839 | .897 | A last snore, a single feather and a start. |

The [Foley](../ru-pair-foley/second.ts) follows these beats. The escapement ticks, the dial chimes, the pillow expels air on both landings and the bishop's nose whistles. The [instruments](../ru-pair-foley/pillow.ts) use the game's own synthesizer.

## Staging

- [The actors](index.ts) follow the pendulum with a slight delay. Eye movement leads the head and shoulders. On a short diagonal the bishop backs up just enough to swing. On a long diagonal his plinth rises a little to clear the neighbours. The Festival portrait needs more clearance than the pointed hat. The near hand remains tucked in until the crossing ends. Both seats and all four casts use the same beat marks. The seed changes the energy of the jumps and the weight of the nod.
- [The watch](clock.ts) has a linked chain, swivel, double-sided enamel dial and two moving hands. The brass case is .58 squares across. The chain pivots in the far hand so the forearm leaves the dial and both faces clear. Its swing stays circular when the torso stretches.
- [The pillow](pillow.ts) has two pinstriped panels with puffed centres and curled corners, blue piping, little gold tassels and a sewn crescent. It turns from vertical to horizontal and flattens to 48% of its depth when the bishop lands on it. The corners recover before takeoff.
- [The prop track](props.ts) uses the middle of the knight's two actual palms. After release the same pillow travels under the bishop's base. It belongs to the bishop's track so that seeking directly past the knight's exit still shows it riding under him. The watch has four meshes, the pillow one and the feathers three. At most five are visible together.
- The first rehearsal put the watch behind a sleeve. Switching hands cleared it. A version where the bishop caught the pillow and hugged it ended with both actors doing the same thing. Letting the pillow carry him across the square gave the knight a reason to point after him.

## Verification

The [nine regressions](hypnosis.test.ts) check the nods, every length of diagonal, the hand and dial positions, compression under the base, continuity at the transfer and landing, rewind, single portraits, the original readings and legal play. Reversing the order of the actors after another take restores the same transforms and mesh identities. Each [legal line](reply.ts) reaches the encore on the second bishop capture of a knight. Bxc6, Bxc3 and Bxh6 show all three takes in succession, including across undo and redo. Bxf3 and Bxb8 give a longer approach to the back rank.

The [mesh probe](measure.ts) sampled 213 instants for each cast, seat, camera angle, portrait setting and seed 41–44. The [fixture](fixture.ts) fills the twelve squares around the short diagonal and then empties them. Those 54,528 samples were clear. During an earlier landing one Festival mitten brushed the head as the arms came down. Keeping the mitten closer to its normal size fixed the brief contact. A further 2,496 samples followed that landing on a three-square diagonal in steps of .001 from .586 to .663.

The probe flags more than two shared vertex cells at 60 cells per square, more than .002 squares of penetration into a portrait or a vertex over .001 squares below the floor. It allows mechanical joints, the held chain, hands around the cushion, the seated base, feathers at the seam and the human bishop's clasped hands at rest. The probe samples the shrinking knight again at a finer resolution. These checks cannot guarantee clearances for every triangle, cast, seed or manual orbit.

The [Gallery review](review.mjs) made sixteen sheets of twelve poses each. The smallest margin across the sheets was 7.71% of the frame dimension. The silent films in `clips/final-modern-detailmovie-43.mp4` and `clips/final-festival-desktopquickmovie-44.mp4` show slow and ordinary playback at 30 fps. Both stayed in frame.

The [live review](live.mjs) measures visible triangles against the play area and the actual caption in English and Russian. Each game exercises both seats, zoom on and off, with and without portraits, across all four casts. The phone close-ups showed the full bishop expression at the poster beat in every test without portraits. The watch and pillow remained visible during their sampled beats. The following runs had no cropping or overlap with captions.

| Capture | Actors | Viewport | Samples | Minimum margin |
| --- | --- | --- | --- | --- |
| Black Bxc3 | 31 | 390 × 844 | 1,024 | 9.8 px |
| White Bxb8 | 31 | 390 × 844 | 1,024 | 10.0 px |
| White Bxd7+ | 27 | 1280 × 840 | 1,024 | 46.9 px |

The phone sequence in `screens/live-reply-festival-b-regular-phone-{407,473,579,707}.png` goes from hypnotism to the ride. Look for the same joke with stand-in photos in `screens/live-edge-festival-b-portrait-phone-{407,707}.png`. The wide desktop example is `screens/live-dense-bn-wide-festival-w-regular-desktop-407.png`.

The two English frames at `screens/live-reply-line2-festival-b-regular-phone-{407,707}.png` show the knight counting backwards and the bishop's reply about ten. Change `-b-` to `-w-` for the Russian exchange. A final run with seed 41 and crowded squares the whole way along a four-square diagonal added 6,816 clear mesh samples.

## Reproduction

Run from the repository root with Bash. Strict type checking passed. All 27 tests passed across the act, props, writing and score. The [local rehearsal transform](insert.mjs) leaves the installed act and props alone. Images, films and logs stay in ignored subdirectories beside these scripts.

```bash
d=work/ru-hypnosis
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/hypnosis.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-pair-foley/score.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
ticks=$(node -e 'console.log(Array.from({length:78},(_,i)=>(.586+i*.001).toFixed(3)).join(" "))')
STYLE=festival DENSE=1 SQUARES=3 MARKS="$ticks" node --import tsx "$d/measure.ts"
SQUARES=4 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/gallery.sh"
node "$d/live.mjs"
GAME=edge PHOTO=1 node "$d/live.mjs"
DESKTOP=1 WIDE=1 GAME=dense-bn MARKS=.407,.579,.626,.707 node "$d/live.mjs"
LINE=2 STYLE=festival SHOTS=1 MARKS=.407,.707 node "$d/live.mjs"
```
