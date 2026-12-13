# Who said that?

The [first visit review](../critic-first-night/NOTES.md) had a good counterexample. The Banter tab knew who said “THAT one landed.” after a missed slap, but the library didn't offer that exact moment. The [new search](../../src/library/quotes.ts) takes its entries from the same visible archive as Banter, with the original move as the key. It restricts them to accepted lines and current positions in the record. An undone move, a rejected suggestion or an opening greeting without a move will not produce a hit.

A match in either language puts a move and the relevant line first in the results, even when the preview has a different set selected. The board letter stays with a Bughouse replay. A quoted line and a studio take of the same scene get separate positions on the list. Enter, previous, next and play list use those positions.

## Checks

- Run `node --import tsx --test work/quote-history/*.test.ts` for both Bughouse boards, late dialogue, undo, redo and content choices. The first run used the wrong translation of Cider. The cast calls him Сидр. All three checks passed after correcting the fixture.
- Run `npm run test:browser -- --grep 'remembered line'` for a preview set different from the actual board. The English exchange came back from a Russian search. The next English search found the castle after the interface switched to Russian.
- Run `node --import tsx work/quote-history/check.mjs` under `RUCKUS_BROWSER=chromium`, `firefox` and `webkit`. Each engine restored the callback, missed slap and castle, kept one favorite through a rematch and found the right board for three Bughouse moves. Both sides of the pancake exchange led to B · 3. Nxe5. The [screens](../../docs/find-quote.jpg) are generated from the Chromium run with [proof.mjs](proof.mjs).
