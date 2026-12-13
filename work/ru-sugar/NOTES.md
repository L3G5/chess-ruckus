# Кусочек сахара · One sugar lump

Пешка протягивает коню кусок сахара на красной варежке. Конь тянется за угощением. Пешка поднимает руку повыше. Конь встаёт на дыбы, делает выученный прыжок и с хрустом забирает сахар. Отпустить большой палец он забыл. Оба тянут на себя. Хлоп! Варежка отлетает к пешке. Пешка с ужасом разглядывает палец, а он уже заклеен пластырем и показывает, что всё отлично.

A well-rehearsed jump earns the knight a sugar lump. The thumb comes with it. The pawn pulls until the thumb stretches nearly a whole square. When it pops loose, the pawn looks appalled. The bandaged thumb gives the whole experience a glowing review.

This is the second pawn capture of a knight, `pxn-encore`. The [act](index.ts) keeps the title, the [Russian lines](../ru-library/encore.ru), their [English counterparts](../encore-writing/index.ts), [extra readings](../ru-entracte-pawns/pawns.ts) and speaker assignments. The scene is legible without dialogue. The [lookup for acts](../encore/index.ts) uses `sugar` and the [prop table](../props/captures.ts) uses `sugarProps`. [StageProps](../props/index.ts) fixes the feeding hand on the audience side for the shot.

I read the animation and sketch passages in *Funny on Purpose* before deciding where to hold the pose. The cube stops overhead long enough for the knight's paws to catch up. The sections on motivation in *How to Write Funny Characters* led to letting the knight pursue the same objective even after the sugar is gone. The physical comedy passages in *How to Write Funny* suggested making the pawn's verdict and the thumb's verdict disagree.

## Timing

The [clock conversion](../choreography/timing.ts) gives the fraction of the slowed clip in the second column.

| Action | Slowed | Business |
| --- | --- | --- |
| .188 | .121 | The pawn offers the sugar. The knight sniffs. |
| .335 | .238 | One jump, both forepaws begging, a glint at the corner of the cube. Suggested poster. |
| .496 | .490 | Crunch. The sugar breaks into six flying crumbs. |
| .592 | .680 | The actors pull apart. The end of the mitten stays in the knight's mouth. |
| .618 | .712 | The grip breaks and the thumb snaps back. |
| .745 | .830 | The knight has left the board. |
| .795 | .867 | The pawn lands. |
| .840 | .898 | The thumb throbs once under the crossed plasters. |

## Physical marks

- The [model](material.ts) has a gold ribbed cuff, four folded fingers, a tapered knitted thumb and two perforated strips curved over each side. The tape follows the same lathe profile as the thumb. The lump has 187 cut grains and a separate highlight.
- The [moving prop](props.ts) follows the actual fist. It stays upright when the pawn leans. On the toss the sugar leaves the mitten in an arc. The mouth target rides the posed head, including its viewing tilt. The felt muzzle, carved lip and human mouth have their own contact points. A portrait mounted over the mouth gets an offset from the front of the print. A carved knight wears its portrait on the cheek.
- Both actors brace before the release. The mitt grows thinner as it stretches. The thumb turns upright on the return, showing the folded fingers in profile. The pawn keeps the far elbow in on a busy diagonal. Seeded changes affect the jump, the height of the offer and the final hop.
- The first phone rehearsal showed the near hand brushing a framed portrait. The pawn now finishes turning before the sweet appears and lowers that fist below the portrait on the way in and out. The Festival knight gives its muzzle more room between the raised paws. The earlier flat tape projected above the rounded end in close-up. The curved strips now stay against the fabric.

## Legal play

The [live check](live.mjs) uses moves replayed from the [legal fixtures](../critic-sight/fixtures.js). The counts are pieces on the active board immediately before and after the move.

| Game | Move | Before | After | Viewport |
| --- | --- | ---: | ---: | --- |
| Standard, `dense-pn` | White bxc4 | 24 | 23 | 390 × 844 |
| Bughouse board B, `packed-e3d4` | White exd4 | 36 | 35 | 390 × 844 |
| Standard, `loose-pn` | Black gxf3 | 19 | 18 | 1280 × 840 |

The Bughouse match starts with two ordinary sets. Four captures on board A supply the drops on B. Board A has 28 pieces at the start of the shot. The sequence on B is `p@e3 p@e6 b1c3 n@d4 b@d3 g8f6 e3d4`.

For each game the check uses 24 instants across four sets, both seats, automatic zoom on and off, and portraits on and off. The white seat uses Russian and the black seat English. The [depth checks](../critic-sight/masks.js) rasterize the visible triangles with all the spectators in place. The 2,304 samples had no crop or caption overlap. Rounded to one decimal place, the smallest visible areas on the phone were 134.0 square CSS pixels of sugar during the offer, 25.9 of stretched thumb during the tug and 20.6 of plaster after the snap. Those measurements include views with automatic zoom off. Each filmed move left the pawn on its destination, the knight removed and the props cleared.

The original exchange can be seen in `screens/live-dense-pn-court-w-regular-phone-335.png` and `screens/live-dense-pn-court-b-regular-phone-592.png`. The first rehearsal left the partner board blank because the depth sampler suppressed its renderer. The screenshot step now restores that renderer and requests a fresh frame. Both boards are visible in `screens/live-packed-e3d4-festival-w-regular-phone-335.png`.

## Geometry and replay

The [geometry fixture](fixture.ts) also tests two artificial layouts. The empty set contains just the two actors. The stress layout adds 12 stationary figures on every adjacent square around the start and finish. The figures include large heads and duplicate roles. This is a clearance test for the animation, separate from the three played games above.

The [mesh check](measure.ts) samples 215 instants in 128 casts per layout. It varies both seats, viewing angles, four pawn and knight combinations, all four sets and the presence of portraits. It compares occupied vertex cells on a 1/60-square grid, then checks print depth separately. The test allows contact at the wrist, glove seams, the sugar on the glove, the bite and the crumbs. It flags more than two shared cells between unrelated surfaces or a portrait intrusion over .002 squares. The 55,040 samples had no unexpected flags. A further 7,744 Festival checks at intervals of .001 covered the begging pose. A vertex grid cannot establish clearance for every triangle or manual orbit.

The [gallery review](review.mjs) records 16 sheets of 12 frames each, including the reverse side with synthetic portraits. The smallest sampled margin is 9.39% of the image dimension. The two local silent H.264 films show Modern in slow motion and Festival at normal speed at 30 fps. The [regressions](sugar.test.ts) verify the bite against independent head coordinates, hand attachment, the spring-back and repair, portrait clearance, reduced motion, landing, rewind and actor order. Strict TypeScript and 26 tests across the act, shared choreography, props and dialogue passed.

## Reproduction

Run from the repository root. The [Vite rehearsal hook](insert.mjs) can link the act in memory before integration. With all three links installed the hook leaves the files unchanged. The measurements, screenshots, films and draft renders stay local.

```sh
d=work/ru-sugar
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/sugar.test.ts" work/choreography/choreography.test.ts work/props/props.test.ts work/encore-writing/encore.test.ts work/encore-writing/readings.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
OPEN=1 node "$d/report.mjs"
ROW=0 node "$d/live.mjs"
GAME=packed-e3d4 node "$d/live.mjs"
GAME=loose-pn DESKTOP=1 PHOTO=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```

For the extra muzzle checks run the following before the full mesh check, which refreshes the Festival report.

```sh
export MARKS="$(seq .24 .001 .36 | xargs)"
DENSE=1 STYLE=festival node --import tsx "$d/measure.ts"
DENSE=1 STYLE=festival OPEN=1 node --import tsx "$d/measure.ts"
unset MARKS
```

During an unregistered rehearsal `node "$d/probe.mjs" sugar.test.ts` and `DENSE=1 node "$d/probe.mjs" measure.ts` run the same tests with virtual imports.
