# Осторожно, брызги! · Splash zone

«У меня уже полная шапка!» Слон видит мокрую гриву и раскрывает над собой складной цилиндр. Вверх дном. Всё поймал, ни капли мимо. Конь мотает головой ещё раз. А лёд забыли? От кубика цилиндр складывается гармошкой. Слон открывает глаза как раз под фонтаном. Конь проверяет второе ухо. Там ещё один.

The bishop knows how to catch the rain. The knight knows how to serve a drink. The bishop is delighted until the ice comes.

The act keeps the name, id, speaker order, [three numbered exchanges](../encore-writing/index.ts) and [alternate readings](../ru-entracte-pawns/pawns.ts). The physical premise came from the Russian line about a full hat. The rider treats that as a drink order. The sprays also leave room for the Festival forecast, the Medieval prayer for rain over the fields and the Modern promise of very local showers.

I read *Funny on Purpose* on cutting a sketch, *How to Write Funny Characters* on character motivation and *How to Write Funny* on physical exaggeration. I kept two practical aims in conflict and made the ice cube nearly as wide as the drink. The last small cube lets the knight notice the problem after the bishop has left.

## Timing

| Action | Elapsed in slow motion | Business |
| --- | --- | --- |
| .187 | .120 | Hands high, hat folded flat |
| .257 | .171 | The hat pops open upside down |
| .296 and .378 | .203 and .283 | Two shakes of the mane, five drops and then four |
| .453 | .392 | The water reaches the brim. A proud glance. |
| .477 | .443 | One last twitch |
| .561 | .633 | Ice lands in the centre |
| .598 | .688 | The hat folds. The bishop squeezes both eyes shut. |
| .621 | .716 | The water crowns. Both eyes open. The [poster](../../src/library/pace.ts) holds this frame. |
| .718 | .809 | The bishop and hat have gone |
| .749 | .833 | Knight lands on the square |
| .847 | .903 | Another cube lands in an open palm |

## Staging

- [The performers](index.ts) move to a fixed side of the camera. The knight's head leads the spray while the shoulders rock in a smaller arc. Two little dips under the incoming drops set up the deep squash. The third twitch has a pause before the impact. Seeded differences in the height of the jump, reach and neck turn keep the contacts on the same clock.
- [The opera hat](props.ts) sits between the actual articulated palms. Two brass loops meet the grips. The crown folds into the base while the brim keeps its thickness. The cube reaches the water as the bishop ducks. The hands pull back together to keep the brow clear. A separate chip of ice falls into the knight's lifted hand after the shared props retire.
- [The splash](spill.ts) uses one hollow mesh. The surface runs around the lip and back inside. Nine fingers stretch at different rates and launch the same nine beads used for the rain. The vertices, normals and bounds update from the action clock, including when seeking backwards. There are at most 15 visible prop meshes.
- The first zoom clipped the Festival knight by up to 6.5 CSS pixels on the phone during the early jump. [The shot](framing.ts) now shares the [Flying lesson timing](../ru-flying-lesson/framing.ts), which reaches the actors before the first shake and stays for the last cube. The first wrist path brushed the carved knight's side-mounted portrait. The hand now comes forward and low when a photo is present. The first rebound also left the bishop looking down. Lifting the gaze as the eyes open lets the audience see both pupils beneath the brim.

## Verification

The eight [regression tests](splash-zone.test.ts) cover the acting, both grips, the cube's landing in the water, expansion of the splash, the last cube, portrait clearance, reduced motion, the poster, caption marks and legal play. Reversing the actors' draw order and seeking after other takes restores the transforms, vertices and normals. In [the legal sequence](reply.ts) White plays Nxg5, Black answers Nxg4, and White plays Nxe6. Undo and redo preserve the three takes.

The [mesh review](measure.ts) placed the [cast](fixture.ts) among eleven neighbours and again on an empty board. It sampled 213 positions from each of 128 combinations per board, covering all four sets, two seats, two angles, portraits and four seeds. The 54,528 samples yielded no unexpected contacts. The review bins vertices at 1/60 square, with a finer check during the exit, and tests the depth of each photograph separately. It allows intended intersections at costume joints, the grips, the folding hat, the water, the chip in the palm and the human bishop's clasped hands at rest. Sparse samples cannot guarantee clearance for every triangle, seed or manual orbit.

The [gallery](review.mjs) made sixteen sheets of twelve frames. The smallest margin was 8.48% of the frame dimension. The local films in `clips/final-modern-detailmovie-43.mp4` and `clips/final-festival-desktopquickmovie-44.mp4` show slow and ordinary playback, recorded silently at 30 fps.

The [live review](live.mjs) uses projected mesh depth and the actual speech balloon. The first desktop pass found 43 caption overlaps on Nxd2 with zoom off. The usual caption marks follow the heads. [Twelve extra marks](framing.ts) cover the ice, the dropping brim and the spreading water. With these in place the review found no cropping or caption overlaps in these positions.

| Capture | Pieces | Viewport | Samples | Minimum margin |
| --- | --- | --- | --- | --- |
| Black Nxg4 | 31 | 390 × 844 | 928 | 31.2 px |
| White Nxc8 | 32 | 390 × 844 | 928 | 22.4 px |
| White Nxd2 | 26 | 1280 × 840 | 928 | 48.8 px |

Both seats, zoom settings and portrait settings were checked on all four sets. Every key prop was visible at the sampled beats. In the phone close-ups the spray occupied at least 294 square CSS pixels and the crest at least 856. The uncovered bishop's full expression was visible at the crest in every sampled close-up without a portrait. Another 1,080 samples followed the Festival phone game in finer steps around the flight and impact.

The stills in `screens/live-reply-festival-w-regular-phone-621.png` and `screens/live-edge-court-w-portrait-phone-621.png` show the splash without and with stand-in portraits. The line about ice appears in `screens/live-reply-line1-medieval-b-regular-phone-621.png`. The desktop retest is in `screens/live-dense-nb-wide-festival-w-regular-desktop-635.png`.

## Reproduction

Run from the repository root. [The rehearsal hook](insert.mjs) returns no transform on the installed [act map](../encore/index.ts), [prop map](../props/captures.ts), [camera-side selection](../props/index.ts) and [live framing](../../src/art/show.ts). Strict TypeScript and 26 scene, shared prop, dialogue and Foley tests passed. Drafts, caches, screens and movies stay local.

```sh
d=work/ru-splash-zone
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --test-concurrency=1 "$d/splash-zone.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-pair-foley/score.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/gallery.sh"
node "$d/live.mjs"
GAME=edge PHOTO=1 node "$d/live.mjs"
GAME=dense-nb DESKTOP=1 WIDE=1 MARKS=.257,.51,.621,.635,.704 node "$d/live.mjs"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs"
LINE=1 STYLE=medieval SHOTS=1 node "$d/live.mjs"
```

For a quick check, `node "$d/probe.mjs" splash-zone.test.ts` runs the tests through the rehearsal loader. `node "$d/report.mjs"` groups any contact flags by pose. Add `OPEN=1` to inspect the open board.
