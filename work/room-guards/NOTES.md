# Holding a seat and closing a menu

On 13 December a [playtest on a small phone](../critic-guest-play/REPORT.md) found a legal drop being sent to the host on a tap meant to dismiss a menu. Selecting a pawn, opening the reserve and tapping above it played P@a3. The same thing happened with a capture through Team signals.

The dimmed area now has its own hit target until the menu closes. Preventing the pointer event alone was insufficient. Chromium synthesized a second click on the newly exposed Undo button. We cancel that touch gesture on the shield and leave the next deliberate tap available. A mouse swipe also leaves the camera alone. An enlarged partner board used to mark the dismissal target inert, which closed both panels. It now stays open. Esc, choosing a name, answering a signal and making a deliberate drop still work.

- Run `node work/room-guards/check.mjs` for the 320 × 568 dismissal exercise, also included in `npm run test:browser`. The local run passed with Chromium, Firefox and WebKit. It checks the actual turn count, board, camera and selected pawn after each tap. The next intentional drop must be P@a3 on turn seven.
- Run `node work/room-guards/photos.mjs` to check a guest invitation, a typed address and four connected tabs. A local PNG made from a thumbnail follows the black pawn on B e7 through setup. Other seats have no portrait. The game type becomes known only on connection, so both boards are offered to guests, with a short guide in both languages.
- Run `node work/critic-guest-play/reserves.mjs` for the check on B. A pawn cannot block Nd6+. Tapping it now explains the problem in the player's language and leaves no false selection. The knight can still be captured and dropped on A for check.
- Run `node work/critic-guest-play/updates.mjs` to see Wait enter and leave the record and answer from Moves. A guest reload during the rematch vote leaves the other votes visible. Returning guests vote again. A host reload restores moves and seats. The setup reminder explains that requests and votes start afresh.
- [Seat tests](../room-seats/guests.test.ts) cover disconnect, host recovery, holding a guest’s chosen team before play, deliberate release, voluntary departure and an already full room. Two-person rooms have no pregame seat choice.

These scripts run locally. The online cases use independent tabs, the game’s local channel and a stand-in for the external room service. They never contact other players.
