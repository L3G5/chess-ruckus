# Джем снова в пути · Follow Jem

The black d-pawn makes three trips in this [example](../../docs/journey.jpg). A player can open any one of the six moves below and follow the arrows by its portrait in either direction. Arrows in the heading stay on the current board. The game keeps its position and original seat.

| Board A | Board B |
| --- | --- |
| 2. exd5 | 1… P@d5 |
| 2… P@e6 | 2. exd5 |
| 3. dxe6 | 2… P@c6 |

On the first and third lines the capture on A sends the pawn to B. On the middle line B takes it and A drops it. A position can have multiple pawns of the same color waiting in reserve. Each link looks up the original piece in the current turns. This also handles a promoted piece going back to its earlier role. No trip appears until the second recorded move exists. Undo and redo change the links along with the score.

A [promotion comparison](../../docs/promotion.jpg) keeps the chosen pawn, the victim, the destination, the portrait and the point in the animation. **Back to** leads to the move that counts. Another take of castling, en passant and a drop also uses the actual squares. A share link or saved favorite still uses a studio example. The local position and photos remain private.

## Checks

[Follow a pawn](check.mjs) on 390 × 844 and 320 × 568 screens. The first small-screen run put the piece picker over the button for another take. We now reserve the full height of the playback controls, including wrapping lines and the extra row. The tab with the selected series also remains in view. Chromium, Firefox and WebKit passed both paths. All photos in these tests were generated labels.

```sh
node --import tsx --test work/bughouse-trail/*.test.ts
node --import tsx work/bughouse-trail/check.mjs
node work/bughouse-trail/release.mjs dist
node work/promotion-touch/release.mjs dist
node work/critic-special-table/alternates.mjs
node work/bughouse-trail/proof.mjs
node work/phone-comedy/shelf.mjs
```

The two release checks use saved tap positions and the visible controls. They can also run with `file` for the portable game or `pages` for the live site. Board B faces the other direction. The promotion check follows a spoken reply back to its recorded move before using Compare.

Use the instructions in [the testing notes](../critic-special-table/REPORT.md) for the other special moves.
