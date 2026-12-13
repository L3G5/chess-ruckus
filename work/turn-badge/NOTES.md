# A hand on the knight

A player tried to drag a knight early while the bot was still thinking. The camera turned by a third of a right angle. On a phone the player’s badge already glowed as Black’s pawn was in the air. The turn banner did say «Ход…», but that was easy to miss.

- [Input](../../src/ui/input.ts) discards the entire early gesture on the player’s pieces. Picking up a second finger for a pinch still works, as do Alt, right-drag and dragging a clear patch of board. Neither the release nor the movement in between can play a move. There is no queue.
- [The turn ring](../../src/ui/hud.ts) waits until the move and local handoff finish. It also waits for confirmation in a room. A quiet highlight on the current status ends if the text changes.
- The selected character replaces the player inside the same ring. A local photo takes priority over the embedded cast portrait. The colour pip stays outside. This applies to reserves too. Other players receive no images.

The [phone test](../../tests/game.spec.mjs) holds Black’s first frame to allow a real touch to start before the landing and end afterwards. It verifies the camera, the record, the next drag to f3 and the subsequent empty-square orbit. It passed alongside the portrait drag, Classic and three-speaker interruption cases. In the [keyboard test](check.mjs), Chromium, Firefox and WebKit selected e2 and d2 at 390 × 844, switched between the two portraits, released, played d4 at desktop size, waited for the bot and found the same crop on d4. No uploads. The fixture reuses a bundled portrait.

Run `node --import tsx work/turn-badge/check.mjs` with `RUCKUS_BROWSER` set to a Playwright engine. Local screenshots go under `screens/`. Use `npm run test:browser -- --grep 'an early drag|Cast assigns'` for the touch and pointer paths.
