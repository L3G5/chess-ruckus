# Камень, ножницы, зарплата · Rock, paper, payroll

«Победителю обе смены.»

«Постой. Там ножницы были.»

Две пешки по два раза встряхивают кулаками. На третий раз одна показывает бумагу. Счастливица вскидывает руку. На расчётном листке видны часы. Тут раскрывается нижняя половина листка. Ещё одни часы. Проигравшая с облегчением сворачивается в камешек и укатывается домой.

The [first player](../critic-first-night/NOTES.md) saw three near-identical pawn captures in five moves. In this [encore](index.ts) each actor keeps a foot on their own square through the count. The hands stop well apart. The loser grins when the [folded slip](props.ts) opens. The winner gets a day shift in gold, a night shift in blue and the whole square to themself.

## Timing

These marks use the action clock. The [four exchanges](../encore-writing/index.ts) and their [Russian versions](../ru-library/index.ts) share the same silent action.

| Mark | Watch for |
| --- | --- |
| .232 and .361 | Two synchronized downward beats. |
| .456 to .500 | The nearer hands show a fist and a spread palm. |
| .536 | The fingers close over one corner of the day shift. |
| .605 | The night shift snaps out in midair. The loser looks delighted. |
| .648 to .752 | The rock rolls backwards. The winner still has both clocks. |
| .795 | The winner lands with a sigh. |
| .890 | The slip has folded away. |

The two clock faces are rigid pieces of the same slip. Its upper corner follows the actual glove. The second panel hinges from the lower edge. In a crowd the winner hops higher and a little away from the viewer. In the first phone trial a pawn on c6 hid half the slip when the clocks opened.

## Reading

Joe Randazzo’s *Funny on Purpose* suggests holding a reaction and keeping the second performer in character. Look at the rock while the winner reads. I borrowed two roles from Scott Dikkers’s *How to Write Funny Characters*, the Everyperson and the Grown-up Child. Here the serious workers have decided the rota with a playground game. In the Madcap passage of *How to Write Funny*, the physical stunt carries a subtext. Getting captured is the only way to clock out.

## Rehearsal

Run from the repository root with Chromium and FFmpeg available. The [gallery and board review](review.mjs) builds on the [lift review](../ru-lift/review.mjs). The [live check](sight.mjs) uses the game's own selection and dialogue, plus the [triangle masks](../critic-sight/masks.js) with just the near glove isolated on each actor. Both Vite servers run on loopback with watching disabled. The images, films and logs are local.

```sh
d=work/ru-payroll
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/payroll.test.ts" work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts work/ru-pair-foley/score.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
OPEN=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/proof.sh"
```

The focused type check and 24 tests passed. [Two local tests](payroll.test.ts) check the order of the gestures, the opening of the second clock, roll, landing, reversed draw order, rewind and reduced motion.

## What the player can see

The games include 1.e4 d5 2.exd5 c6 3.dxc6 bxc6 and [13.cxd6](../critic-sight/fixtures.js). They reach those captures with 31, 30 and 25 pieces respectively. Both seats, all four casts and synthetic portrait discs are included. Each percentage is the smallest visible share across those views, compared with the same object drawn in isolation. The hand samples run from .456 to .500 and the paper samples from .536 to .648.

| Local Chromium viewport | Sampled poses | Open palm | Fist | Slip | Smallest frame margin |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | 528 | 97.4% | 100% | 97.9% | 74.7 px |
| 1280 × 840 | 528 | 97.1% | 100% | 98.0% | 178.6 px |

Neither the screen edge nor the captions cut into the actors or the paper in these samples. See `screens/live-phone-modern-d5c6-w-en-456.png` for the throw and `screens/live-phone-festival-dense-pp-b-ru-605.png` for the view above c6.

The [geometry check](measure.ts) sampled 49,664 paired poses with seven neighbours and another 6,208 on an open board. Each pose uses the production rigs and the [vertex checks](../ru-angle/contact.ts). No pair of unrelated parts shared more than two cells on the 60-cell grid per square. No portrait penetration exceeded .002 square. The upper edge of the full-sized slip stayed within .0063 square of a glove vertex. The grip itself, sleeves brushing their own clothing and the head under its own portrait are allowed. Sampling can miss intersections between frames or vertices.

The silent browser review produced 624 frames across 40 sheets and three short films. The closest sampled edge was 7.86% of the corresponding canvas dimension. Each of the 26 board runs ended with the right pawn on the destination and the other pawn gone. The two clocks are easiest to see in `screens/phone-modern-openingmovie-46.mp4`. For the tightest crowd, see `screens/phone-festival-crowdreversephotomovie-43.mp4`. The regular speed gallery take is `screens/final-court-phonequickmovie-43.mp4`.

The masks cover the default close views. With zoom off the clocks are smaller and a portrait can turn edge-on. The review used software WebGL and emulated touch. Physical phones, real portraits and speaker playback were outside this check.
