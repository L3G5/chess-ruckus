# Two-board return fixtures

[fixtures.ts](fixtures.ts) plays both ordinary Bughouse starting arrays through `Match.push`. Every drop specifies its exact `dropId`. A return to the same king takes three drops. The capture after the first visit sends the piece back to the other king. A second capture there enables the third drop.

Use the exports in a browser with `await import('/work/critic-crossing/fixtures.ts')`. Each returns a complete local four-seat `match`, the visitor's `id`, the addressed `kingId` and zero-based indices in `match.turns` across both boards. Pass `target=0` to exchange A and B. The default is 1. For a fixed view, keep `match.options.seatBoard` when calling `game.begin`, then pass each turn's board, canonical move and seed to `game.perform`. Allow both lines and the cooldown to finish when testing a successful exchange. A single jump to the end of the whole scene advances only one line.

## Five returns

`crossing(role, target = 1)` uses the following four-ply openings on A. All three drop indices are the same across roles.

| Role | Visitor | Opening on A | First on B, 4 | Back on A, 6 | Repeat on B, 14 |
|---|---|---|---|---|---|
| p | A:e2 | e4 Nf6 d4 Nxe4 | P@e6 | P@b6 | P@d2 |
| n | A:g1 | Nf3 e5 Nd4 exd4 | N@e6 | N@b6 | N@d2 |
| b | A:f1 | e4 d5 Bc4 dxc4 | B@e6 | B@b6 | B@d2 |
| r | A:a1 | a4 e5 Ra3 Bxa3 | R@e6 | R@b6 | R@d2 |
| q | A:d1 | e4 Nf6 Qh5 Nxh5 | Q@e6 | Q@b6 | Q@d2 |

B replies to the first drop with `dxe6`. A replies to the second with `axb6`. B then plays `e4 Nc6 d4 Nf6 Nc3 g6` and the same visitor drops on d2. Neither side checks during the 15 plies. The first and third meetings involve king `B:e1`, and the middle one involves `A:e1`. Between the two B meetings there are seven intervening plies on B and two on A. The bishop changes square color.

## Additional routes

| Export | Key indices | Observations for the default target |
|---|---|---|
| `crownBack(promotion = 'q', target = 1)` | promoted 8, captured 9, first 10 | A plays `a4 e5 a5 d5 a6 Nf6 axb7 Nc6 bxc8=Q Qxc8`, then B plays `P@e4`. The original `A:a2` meets `B:e1`. All four promotion choices work without check. |
| `entryCheck(role, target = 1)` | first 6 | The same opening captures lead to `P@d7+`, `N@d6+`, `B@d7+`, `R@e7+` or `Q@d7+`. Each addresses `B:e8` with four legal replies. |
| `crowdedPocket(target = 1)` | first 4, middle 8, selected 16, repeat 18 | Select `A:e2` from the second slot after index 16. Another pawn arrives at 17. Dropping the selected pawn at 18 leaves `A:c2` and `A:a2` in that order. |
| `retryCrossing(role = 'p', target = 1)` | first 4, middle 6, repeat 14, retry 24 | Five drops in all. The three visits to the target are e6, a6 and d2. Use the last one to check recovery after a lost dialogue. |

[routes.ts](routes.ts) supplies `inBlack(match)` for the same tests with a black guest. It plays a white waiting move on each board first, then reflects the ranks, so every index advances by two.

## Callback defect and verification

The director initially remembered the two lines of a fixed-row reply as soon as it selected the script. A busy speech bubble could reject that reply, leaving zero recorded lines. On the next visit the match proposed the same row correctly, but the director suppressed it as already heard. [retry.ts](retry.ts) reproduced the failure at index 24. After the director change, all ten combinations of role and target retried successfully.

[recovery.mjs](recovery.mjs) checked the fix through the actual browser speech channel with fast moves and a deterministic director. The Russian game accepted two lines of `arrivalP` row 0 at index 4. `B:g7` was speaking at 14, so the first `repeatP` received zero lines. At 24 both lines and both gestures for `repeatP` row 0 went to `A:e2` and `B:e1`.

## Rules and synchronization checks

* All 28 tests across the rules, multiplayer and crossing suites passed. The seven crossing tests include local undo and redo, live guest deltas, full guest rejoin and a host reload just before the final drop. The host checks covered 40 four-seat games and 12 games split between human and bot seats. Bot moves were supplied by the fixtures.
* [reference.ts](reference.ts) and [reference.py](reference.py) compared both colors and both target boards against the existing optional chess 1.11.2 reference. All 80 games, 1,272 plies, 2,544 post-move board positions, 80,210 legal choices, 248 transfers, 208 drops and 16 promotions agreed. The reference checks SAN, FEN and the full legal move lists. The TypeScript tests separately track individual IDs because FEN stores reserve counts.
* [browser.mjs](browser.mjs) ran four Chromium tabs over the local BroadcastChannel transport with public network requests blocked. One guest paused on the moves dialog through two transfers and caught up. The selected pawn remained selected after another arrival. All four clients agreed on the two 3D casts, pockets, seeds and moves, including the rematch promotion of `B:a2` and its return as a pawn to A. No duplicate visible ID was observed. This test used reduced motion and muted dialogue. Remote WebRTC was outside this run.

Run from the project root. The independent reference script uses the optional Python package under `work/chess/.reference`.

```sh
node --import tsx --test --experimental-test-isolation=none work/chess/rules.test.ts work/multiplayer/*.test.ts work/critic-crossing/*.test.ts
node --import tsx work/critic-crossing/reference.ts
node --import tsx work/critic-crossing/retry.ts
node work/critic-crossing/recovery.mjs
node work/critic-crossing/browser.mjs
```
