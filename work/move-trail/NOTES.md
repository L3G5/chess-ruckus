# 9. Nf3

The [phone playtest](../critic-second-night/NOTES.md) caught a problem. While Brio was finishing a joke about jumping rope, the replay button switched to the bot's reply. Back in the library, the left arrow moved to an unrelated performance. The same character had visited f3 on three separate moves.

The viewer now uses [the current board’s move order](../../src/library/timeline.ts) for a game replay. Each arrow gives its destination in algebraic notation. The header identifies the current move number, side and, in Bughouse, board. The ends have a disabled arrow. **Replay moves** starts from the current move, or from the first when at the end. It stops after the last turn instead of continuing into the studio. Every move uses the normal recorded performance. The controls keep their speed and language. Entering the search results, switching to Favorites or exploring studio variations restores their own previous and next behaviours.

The previous turn gets a direct story link on the reply. **Moves** shows each accepted chapter and a shortcut to watch it. A two-line ending can follow the opening immediately after a capture. Both labels then read out of two. Undoing that move reopens the story, so the first chapter reads 1/3 again. Incomplete chapters play only the lines heard up to that turn.

## Reproduce

The [fixture](fixture.ts) follows the legal Petrov variation from the playtest and pins the three Jump Rope lines to 2.Nf3, 4.Nf3 and 9.Nf3. The other cases end the story early with Kxf7 and alternate moves between the two Bughouse boards. No photo, network room or hidden content is needed.

- `node --import tsx --test work/move-trail/timeline.test.ts` checks three positions, the record after undo and redo, retired turns, disabled chatter and board order.
- `node --import tsx work/move-trail/check.mjs` uses the real controls. Chromium, Firefox and WebKit passed twice at 320, 390 and 1184 CSS pixels. The second run also checked the shortcut under the reply. The arrows and queue stayed on the chosen board. Changing language or jumping into Search kept the move available. Returning to Moves restored focus to the tapped chapter.
- After the Chromium check, `node work/move-trail/proof.mjs` lays out [the three phone views](../../docs/move-trail.jpg). Intermediate screenshots stay in `screens/`.
- The Playwright suite now includes the end of this nine-move game and a keyboard and pointer round trip. All six targeted cases passed.

The [release check](release.mjs) played 1.e4 through the public keyboard controls on Pages and in the standalone build. Black answered 1…e5 in both. Going backward to 1.e4, stepping forward and returning to the board left the record unchanged.
