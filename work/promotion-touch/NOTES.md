# Let the player choose

A destination tap on a phone opened the promotion dialog on pointer release. In Chromium the browser then synthesized a click at the same screen position. For White's b7xa8 that click dismissed the chooser. For Black's b2xc1, a tap on the captured bishop's face could select **Rook** without the player noticing. The game had correctly processed the board action. The second event landed on a new layer.

[Board input](../../src/ui/input.ts) now consumes the end of a canvas touch when that gesture has already left the board blocked. A fresh gesture on the dialog still works, including a tap outside to go back. The playtester repeated 21 cases with taps, drags and a mouse over both promotion ranks. All held the choice open.

The library was also freezing its opening shot a fraction before the pawn changed shape. All four [promotion posters](preview.test.ts) now stop at 88%, with the chosen figure visible.

## Reproduce

The [browser test](../../tests/game.spec.mjs) uses two legal positions to test the destination tap, dismissal, reopening and an explicit underpromotion.

```sh
npm run test:browser -- --grep "a promotion tap"
node --import tsx --test work/promotion-touch/preview.test.ts
node work/promotion-touch/release.mjs
node work/promotion-touch/release.mjs dist
```

[The full phone games](release.mjs) start in the menu and play the opening moves by touch. Running without an argument measures square centres in the default 390 × 844 view. The `dist`, `file` and `pages` checks use those same positions without opening a development console in the game. Both games end the test by replaying the promotion from the turn panel.

## Reaching for a move early

The full phone suite then caught one other timing case. A player reached for the g1 knight as 1…e5 landed. The pawn stunt started a camera move and the second attempt missed g1. I fixed the test's draw to a real 1…e5 and that same prank, which reproduced the missing wide shot. The wait hint now also asks the next landing to leave the camera alone. Both pawns can do the routine and a fresh drag plays 2.Nf3. The original press cannot move anything.

A capture with promotion uses a different clock from an ordinary promotion. To show the promoted figure at the same size in the replay, the thumbnail now takes the 88% pose on the actor's clock. The test checks both timings.
