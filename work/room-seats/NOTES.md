# Keeping track of four players

The [first phone playtest](../critic-parlour/NOTES.md) caught a four-player swap that changed who played on each team and left every guest labelled “Connected”. The host could only guess which friend had become their teammate. See the [updated room on a phone](../../docs/lobby.jpg).

### Identity and recovery

In a four-person game the host numbers guests as they arrive. The host keeps the assignment when a guest chooses a different seat, accepts an exchange, disconnects, returns or enters a rematch. Releasing a seat or leaving voluntarily frees its number. The protected record in the host tab can restore the labels in any arrival order. It also handles an older save that predates numbers. The public update has only a seat and small number per guest. Numbers apply to one room. No name or photo is sent.

Show the two numbers on a pending exchange. Stop suggesting an invitation for the teammate when that seat is filled. When a host restores a game with seats still offline, open the reconnect controls. Wi-Fi guests need a new invitation in their original tab. A fresh tab trying to join a full room gets one explanation.

### Following the game from the room

Keep the latest move and side to play above the chairs. On check, show which board needs attention. A result takes the place of the turn indicator. Use the authoritative record even when the visible board is waiting for an animation to end. Reuse the live region and preserve keyboard focus while the moves change. A new game now identifies who would be affected before opening setup. Escape goes back to the board. Leaving from the room still returns to the room on cancel.

Tapping the enlarged partner board at a shared device switches boards just like its thumbnail. In an online game the player still controls only their own seat. The Chess960 king-then-rook rule stays visible in setup, on joining and at the top of Help, including 320-pixel phones. Undo and Redo fit side by side in the Russian record with four footer actions.

### Repeating the checks

- `node --import tsx --test work/room-seats/guests.test.ts` exercises numbering, restores, snapshots and move display.
- `node work/rejoin-signs/lobby.mjs` exercises one full room with two languages, held seats, swaps, reloads, a fresh tab, cancellation and closed games. Browser screenshots in the local screens directory hide codes.
- `node work/critic-parlour/parlour.mjs` plays touch games through real taps, including two matches with bots and four humans. The expanded-board step tests the corrected behavior. The original observations remain in the report.
- `FOUR=1 DIRECT_CASES=1 node --import tsx work/room-direct/return.mjs` restores all four Wi-Fi seats from isolated profiles. All seats exported the same eight moves after both a guest reload and a host reload.
- `node work/room-seats/phone.mjs` rebuilds the room contact sheet. No invitation is shown.

These checks use browser profiles on one Linux machine. They cover switching seats, synchronising both games and returning to a held seat. They cannot establish the route through a particular home network.
