# Multiplayer on a phone

I could play all eight combinations with touch. The hardest moments came before the game and after an interruption. Friends needed to know who was on their team, where to go after reloading, and whose move it was while a dialog covered the board.

## What I played

| Game | Same device | Private Wi-Fi room |
| --- | --- | --- |
| Classic | English, automatic rotation and full motion. Played 1. f3 e5 2. g4 Qh4# through the Black wins screen. | English host as Black, Russian guest as White. Played 1. e4 d5 2. exd5 with Room and Moves open in turn on the waiting player's phone. |
| Chess960 | Russian, position 3. Tapped f1 then g1 and f8 then g8. Both kings and rooks exchanged squares. | Russian host as White, English guest as Black. Black castled while White watched the first castle. Tapped the live return control and verified both castles in the record. |
| Bughouse, four humans | Russian. Played e4, d5, exd5 on A. Tapped the small board, played e4 on B and dropped the transferred pawn on c6. Replayed the drop, undid it and restored it. | Four independent profiles. Moved to an open seat, traded seats, requested a pawn, blocked a check after a guest reload, restored the host, recaptured, resigned and voted for a rematch. |
| Bughouse, two against bots | Russian, Black on A and White on B. Both humans made moves, both bots replied, and I checked each board's move list. | English host as A Black, Russian guest as B White. Sent simultaneous requests for a knight and a pawn. Both players moved and received replies, and both downloaded the same BPGN. |

The private team game also produced a useful manual check. The A bot played e4, d5 was answered by exd5, then A Black played Qxd5. B White had requested a pawn before the capture. The request cleared, B White placed it on e6, and the B bot replied Nxe4. Both downloaded records included the same order of moves. Bot choices can vary. The script checks both human moves, both bot replies and matching records.

## Retest after changes

All five script cases passed in the updated workspace. Together they cover the eight combinations above.

- A guest's number now follows them through a move to an empty seat, a swap and a host reload. The swap prompt separates guest numbers from board and color at 320 × 568. The host sees whether the next arrival will be a teammate.
- The returning host lands in Room, with the invitation button, a short recovery instruction, and both boards' latest moves and turns visible. A disconnected guest is told to ask for a fresh invitation and paste it into the same tab.
- Setup and the guest lobby show how to castle. Help is tappable at 320 pixels and opens with the current variant's rules. Both players still castled.
- White's Russian Room strip changed from “1. e4 Ход чёрных” to “1… d5 Ход белых” while the panel stayed open. After recovery, the two-board strip retained A's exd5 and B's P@c6.
- The Russian Undo button moved from x = −4 to x = 23. Back wraps onto its own row and the full label of each action is visible.
- After 2. exd5 in Classic, I reloaded White and opened a new private invitation in a fresh profile. The room held the original seat. The revised message explains when to use the original tab and when the host should open a seat. The conflicting second tip disappeared. A fresh invitation pasted into White's original tab restored the record.

## Remaining refinements

1. **Explain the enlarged board.** While sharing a phone, tapping the small board switched boards as expected. After using the magnifier, tapping a piece on that enlarged board closed the preview and left the original board active. Making the switch button read “Play on B” in the enlarged view would distinguish it from the board preview.
2. **Clarify New game inside a room.** During a four-player rematch, New game opened the same panel as Room. The host must end the room to pick a different variant. A brief explanation at that point would help players understand the effect on everyone else.

## What needed fixing on the first pass

### High priority

1. **Identifying teammates.** Host a four-player room as A Black. Guest 1 arrives as B White, chooses the open A White seat, then guests 2 and 3 join. Have guests 1 and 2 swap after the room fills. The original host view said “Connected” or “На связи” for every guest. The dialog looked identical before and after this swap, although the host had a different partner. The old advice to invite the teammate first also survived the move. Keep each guest's number through a seat change and update the invitation advice as seats fill.
2. **Recovering the room.** Reload the host tab after playing on both boards, then select **Resume as host**. The first pass showed a paused board. The host had to infer that the gold outline meant to open Room and send three new invitations. The host reload screen also asked the host to send a reply to the host. Show each person their own next action and open the host's reconnect controls when guests are missing.
3. **Finding the castling rule.** On a 320 × 568 phone, select Chess960 in either multiplayer setup. The first version removed the king-then-rook hint and hid Help outside Bughouse. The Chess960 section began 1,794 pixels down the Russian guide even when reached with a keyboard. Put the rule beside setup, in the guest lobby and at the top of variant help.

### Medium priority

4. **Knowing when to return to the board.** With White's Room dialog open after e4, Black played d5. The visible dialog still showed only that everyone was connected. The result could likewise be reduced to a rematch invitation before anyone saw the winner. Keep the latest move and turn visible above the seating list, including both boards in Bughouse.
5. **Reading the Undo button.** On Russian 320 × 568, make moves on both boards, undo once and open Moves. Redo adds a fourth button. Undo's left edge originally measured −4 CSS pixels and the first letter was cropped. Allow the controls to wrap.

## Repeating the checks

Run `node work/critic-parlour/parlour.mjs` from the project root, or add `local`, `classic`, `chess960`, `team` or `four` to run one part. The script starts a Vite server on loopback, uses separate Chromium contexts, and taps visible controls and real board coordinates. Screenshots go in the ignored `screens/` folder. Invitations and replies travel in memory, and screenshots hide their fields.

For the longest manual case, start with A Black as host and restore the original teammate via the swap described above. Play e4 and d5 on both boards. B White plays Bb5+ and B Black opens its replay. A White captures exd5. The replay should offer “Check! · Pawn ready”. Reload A White's tab, rejoin there with a fresh invitation, return from replay and drop P@c6. Reload the host tab and reconnect the guests in the order B Black, B White, A White. A Black can now capture Qxd5. B White should receive that pawn. B Black resigns. All four records should end with P@c6, Qxd5 and a 0-1 result. All four must accept the rematch.

The tests used Chromium 148.0.7778.96 on Linux with portrait touch emulation at 320 × 568, 360 × 640, 375 × 667 and 390 × 844. Both English and Russian appeared within the same games. Most checks used reduced motion. I used full motion for the rotated Classic game and the Chess960 guest. The tests cover same-device play and local browser-to-browser Wi-Fi connections. They do not establish behavior across physical routers, real phone keyboards, other browsers or the public room service.
