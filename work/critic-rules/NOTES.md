# Chess rules and player controls

## Local Bughouse Redo

In a two-player team game, let White on B open. Play e4 on A, request the board switch before the animation finishes, and play d5 on B before Black on A replies. Wait for both replies. Undo twice, redo once and pause.

The first Redo used to select A and schedule a new computer reply after 420 ms. The new move discarded the rest of the saved game, including the other player's move. After the change, the game returns to the board of the next recorded human turn. A pause of 2.2 seconds left both positions unchanged, and the second Redo restored the original five plies. The test uses the normal animation and worker clocks, with no fixed computer opening.

## A draw delivered with check

From the regular starting position play `1.e4 d5 2.Bb5+ Nc6 3.Bc4 Nb8 4.Bb5+ Nc6 5.Bc4 Nb8 6.Bb5+`. The third appearance of the checked position ends play. The game correctly recorded a draw, but the screen reader announced “Checkmate. Draw.” and the army acted out a checkmate, including the replay link “Last rank standing”.

Using the actual outcome reason for checkmate corrected both the announcement and the reactions. The tests also cover Nxg5+ leaving only kings and a knight, a Chess960 rook check on halfmove 100, and a genuine Qg7# taking priority on halfmove 100. Chromium passed all four in English and Russian. The checks inspect the live announcement and reaction ID, without relying on speech synthesis.

## Bughouse opening choices

When neither reserve contains a piece, the opening repertoire could return before evaluating captures that would supply a mating drop to a teammate. Both cases below begin from normal starting positions and involve no prior captures.

| Board A | Board B | Delivery | Replies supplying mate before | Replies supplying mate now |
| --- | --- | --- | --- | --- |
| 1.e4 e5 2.Nf3 Nc6 | 1.f4 e5 2.a3 Bc5 3.a4 | Nxe5, P@f2# | 0/36 | 36/36 |
| 1.d4 d5 2.c4 | 1.e4 f5 2.Bc4 a6 | dxc4, P@f7# | 21/36 | 36/36 |

The bot now checks for the existing bonus for a mating drop before accepting a book move. Tests used seeds 0–11 at two plies on Easy, Medium and Hard. A further seed 31 run at normal budgets found both deliveries on each level after the change. Both examples are permanent [search regressions](../chess/search.test.ts). This measures a decision with the two boards as given. If the teammate plays before the capture arrives, the opportunity can disappear.

## Chess960 king moves

The local Python chess reference agreed on 271,128 legal king moves from 57,764 sparse positions. These cover both colors, all starting king and rook files, one or both entitled rooks, and an optional attacking piece. Each move could be selected through the game's square mapping. Among 54,232 castling moves, 15,602 left one piece stationary, 4,858 exchanged king and rook squares, and 9,140 shared the king's destination with an ordinary king step. The checks also verify final actor IDs.

## Reproduction

Run from the project root. The two browser tests use a local Vite server and Playwright Chromium. The optional Chess960 comparison uses the local Python package described in `work/chess/NOTES.md`.

```sh
node work/critic-rules/redo.mjs
node work/critic-rules/draws.mjs en
node work/critic-rules/draws.mjs ru
node --import tsx work/critic-rules/partner.mjs
python3 -B work/critic-rules/castles.py | node --import tsx work/critic-rules/castles.mjs
```

## Follow-up on a draw delivered with check

With dedicated draw reactions, the first three positions now open their specific draw scenes and the last position still leads to mate. The public controls passed those four cases in both languages in Chromium, Firefox and WebKit. [The extra live trial](../russian-comedy/ties-live.mjs) checks the two kings and surviving cast in the player. [The library trial](../russian-comedy/ties-browser.mjs) checks all 16 exchanges and changing sets during a replay.
