# Three versions of 2. exd5

A [first-night playtest](../critic-first-night/NOTES.md) found that a player could watch one capture from the game but had to leave that replay to discover the other actions. The index said 11/15, which counted every capture by a pawn including all the other opponents. The player wanted the different things one pawn could do to another one.

[These three phone frames](../../docs/compare.jpg) belong to the same pair. The recording remembers the game’s actual hand slap and Len’s comment on his earlier miss. **Compare** cycles through the pawns’ high five, the payroll dispute and the queue. **Lines** changes the script under an alternate. A varied performance can still return to the recording. Camera, colour, actors, their local photos and the underlying move stay in place. Alternate dialogue is never added to the record. Returning to a public callback by way of the other routines also restores its two performer codes and original lines.

### Framing

The ordinary viewer used to reserve room for the tallest possible trick throughout every move of the same kind. It now fits the action to the measured actors and props, using the same rehearsal as the enlarged view. A high five starts close to the board. The camera follows the leap using a smooth rise and return worked out before playback. Measuring the first and last hand positions keeps dragging back and forth consistent. The picture has an unobstructed top edge with the controls above it. WebKit reported an intermittent resize warning under rapid viewport changes. Coalescing updates into the next animation frame passed two consecutive checks.

Measure in a 390 × 844 Chromium viewport with `node work/compare-replay/framing.mjs before`, then run again with `after`. Use `pair` for side-by-side source frames. The first sweep covers 72 moves and 90 capture routines in four casts, with 41 positions and one poster for each. Mesh bounding boxes include empty corners. This is a conservative check at those positions, not a guarantee for every moment, orbit or manual zoom.

### Checks

- `node --import tsx work/compare-replay/check.mjs` keeps the missed slap, camera, actors, alternate lines and castle while switching languages and cycling all 12 knight moves. Chromium, Firefox and WebKit passed. The tests use a scripted sequence of legal moves with a fixed seed.
- `node work/compare-replay/proof.mjs` builds the three-column example from Chromium.
- `node work/compare-replay/controls.mjs` measures seven viewport sizes in two languages, each with and without an enlarged preview. Check every button against the canvas and all other buttons. Passed in Chromium, Firefox and WebKit.
- `npm run test:browser -- --grep "compare all three"` repeats the actual game with board clicks and checks the recording after comparing. This is part of the main browser suite.
