# A pawn in time

A [Bughouse player](../critic-bughouse-captain/REPORT.md) paused the replay of Bb5+ while waiting for a pawn to block check. The host delivered that pawn and the opponent immediately captured a second pawn on the same board. Both notices concerned the smaller board, but only one changed the viewer’s legal replies.

[The new header](index.ts) reads the confirmed record and compares the pieces in the viewer’s reserve with the ones on their paused stage. The new delivery remains visible over the second capture and a separate count handles more than one arrival. A return button goes straight to the game, even when the viewer has enlarged a film. Opposite colours and an earlier round get no receipt. The host’s result and a disconnection have priority. A partner can ask for a piece or withdraw the request. Status updates keep keyboard focus and the playback position intact.

## Verification on loopback

Each browser player occupied a separate profile on one machine and used the visible controls. The servers blocked external requests. The scripts keep screenshots in the local `screens/` folder.

- `node --import tsx --test work/room-replay/live.test.ts` covers four scenarios, including two drops, a resignation without another move, stale state and an unanswered request.
- `node work/room-replay/four.mjs` opens both boards, pauses B Black’s replay and triggers the deliveries with exd5 and Qxd5. The header keeps the right colour, board, pawn and check in both languages. Return, block with the chosen photo pawn at c6 and watch the recorded game end from a second replay. All four scores agree. Tested from 320 × 568 to 1365 × 780 in Chromium.
- `node work/room-replay/duel.mjs` and `node work/room-replay/duel.mjs chess960` exercise an opponent’s new move, keyboard return, resignation, the two results and matching downloads in Classic and Chess960 position 3.
- `node work/room-replay/signals.mjs` exercises two friends against bots. A request appears, changes language and disappears when withdrawn. The close button receives focus. The partner then requests a knight and leaves the game. The notice leads to the room, with the same paused frame until the viewer chooses to leave it.
