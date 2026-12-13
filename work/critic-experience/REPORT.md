# Single-player viewing notes

## What came through in play

The same black knight took twice on c4. On move 5 it flipped a pancake onto a pawn. On move 7 a queen danced her last swan dance to its accordion. Both jokes read clearly at 390 × 844. On desktop the knight’s ice cream story paid off when he was captured. Moves and Banter made the setup easy to find again.

I would keep the default capture speed. Ordinary moves usually lasted around a second and captures about 2.4 seconds. Captures with timed dialogue ran 2.9–3.4 seconds. A capture and recapture together already took 5.0–6.7 seconds from committing the move to getting the board back.

The tiniest props still need context. In a wide shot at 360 px the bishop’s saucer looked like a white dot until the caption helped. The coat pile and fishing rod read immediately.

In both languages the timing of the bows sold the repetition joke in Curtain Call / На бис. While browsing, I spotted Another take first and nearly missed Compare under the title. Searching for “knight takes pawn” found the exact pairing. “Pawn vs pawn” returned no results in the initial pass.

## Scope and follow-up

I played White against the default Medium CPU using pointer or touch input in Chromium. The initial sessions covered 34 plies in English at 1440 × 900, 28 in Russian at 390 × 844 and 30 in English at 360 × 740. The last ended in mate. Of 32 captures, 10 got dialogue. These observations cover emulated screens. Audio and physical phone performance were outside the test.

Follow-up games and isolated replays confirmed the changes.

- The phone close-up made the pawn’s dodging hands visible within the original 2.3 seconds. Skip worked during Drumroll and the CPU knight’s ice cream close-up. I could immediately play Nf3.
- The final 12...Qxe4+ reply stayed above the checked king on both phones. The scrolled Moves header stayed flush with the top.
- At 360 × 740 the serial shelf grew from 30 to 108 visible pixels. Both languages showed two complete rows and the selected ice cream scene after clearing search.

## Replaying the Russian game

Use a fresh Playwright page on the Vite development server. Set the viewport and ru-RU locale before navigation. From this directory, isolate the pancake scene with the following calls.

```js
import {prepare, playOne} from './repro.mjs'

await prepare(page, 9)
await playOne(page, 9)
```

Indices are zero-based. Use 10 for Drumroll, 13 for the accordion, 14 for The Roly-Poly, 20 for Wet Paint and 23 for the perfume check. Use `await prepare(page, 28)` alone and open Moves to inspect the complete record. The helper restores the position and fixes the scene draw for one move. Later CPU replies can vary.
