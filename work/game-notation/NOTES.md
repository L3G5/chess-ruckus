# Searching the current game

`notationHits(turns, query, bughouse)` returns the original turns and their
`moveLabel` strings, newest first. Pass the live list again after undo or
redo. The helper reads no dialogue and stores nothing.

`isNotationQuery(query)` recognizes a score entry even if no turn matches.
Use it before folding punctuation for dialogue search. `parseNotation`
also exposes the normalized SAN and a separate check or mate suffix for
studio search. Only recorded turns establish which moves were played.

- `Nf3`, `exd5`, `N3d2` and `Nb1d2` keep captures and disambiguation.
  Case matters for `bxc4` (pawn) and `Bxc4` (bishop).
- `O-O` and `0-0` find short castles, including Chess960. `O-O-O` finds
  long castles.
- Add `+` for check or `#` for checkmate. Use `exd6 e.p.` to narrow
  `exd6` to en passant captures.
- `bxa8=N` and `P@e5` specify the square. `=N` finds any knight promotion.
  `N@` finds any knight drop.
- `2.` selects White and `2…` or `2...` selects Black. In Bughouse use
  `B · 2… N@d3+`, `B N@d3` or the exported form `2b. N@d3+`. The board
  needs a separator in front of a move, so `a4` searches both boards.
- Russian initials work with Latin files, including `Кf3`, `Крe2`,
  `С:c4`, `Л1xf2`, `b8=Ф` and `П@e5`. Use `x`, `х`, `×` or `:` for a capture.

Run `node --import tsx --test work/game-notation/notation.test.ts`.

## This game · В этой партии

[The first example](../../docs/find-move.jpg) shows both e4 pawns. A board label narrows the search. The second selects a real drop with a Russian pawn initial. The third shows a knight promotion. A title under the move identifies its animation when nobody spoke. If somebody did, the lookup keeps the recorded speech or reaction. Only accepted lines can appear in a search for words.

The first browser run went directly to a pawn walk where the player had seen a slap. Now [searchRecord](../../src/library/quotes.ts) retains the original link to that reaction. A search for the move itself still works after disabling all speech. An archived reply on board A never becomes the caption of a matching move on B.

Run [check.mjs](check.mjs) with `node --import tsx` to try the same moves in a browser. Chromium, Firefox and WebKit passed both boards, undo and redo, both sides of a promotion, repeated knight moves and en passant. [The quote tests](../quote-history/check.mjs) reopened the missed slap and the dialogue after a rematch. The [release check](../promotion-touch/release.mjs) taps through both openings and alternates between the recording and its studio example.
