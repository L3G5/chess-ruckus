# Bughouse from a guest’s phone

13 December 2026

Both human lineups worked on one screen and across local room tabs. The most serious issue I found was an unintended online move when dismissing the reserve list. The game now ignores that tap on the board and on the controls underneath. I also retested lobby seat recovery, incoming team requests and the rematch count after changes to the shared game.

## Highest impact findings and retests

### 1. A tap outside the reserve list played a move

On a 320 × 568 phone, start Bughouse with four people. On A play **1. e4 d5 2. exd5 e6 3. dxe6**. On B play **1. Nc3**. Select the first Black reserve pawn, then tap the count to open the two-piece list. Tap the dimmed square **a3** just above the list.

On the first pass both B players and the host recorded **1… P@a3**. Online play has no Undo. In a 1024 × 720 view A Black selected f7, opened Team signals and touched the shaded e6 square. The capture **3… fxe6** went through, too. The original masked screenshots are in the local `screens/online-dismiss.png`, `online-did-dismiss.png` and `online-recorded.png`.

After the first change, the board stayed put. A touch over Undo on a shared phone still reversed Nc3. The touch started and ended on the dismissal surface. Chromium then sent the click to Undo after that surface disappeared. The same sequence could close both Team signals and the enlarged partner board.

**Retest passed.** Dismissing over a3, e6 and Undo kept **1. Nc3** and **3. dxe6** on record. Deliberate taps then played **P@c6** and **fxe6**. Team signals closed alone while the enlarged partner board remained in view.

### 2. A guest could change teams on refresh

Start an online four-person room as A White. Guest 1 is B Black. Have them pick the open B White seat, refresh their original tab and choose **Rejoin room** before anyone else arrives. In the first run Guest 1 came back on B Black without warning. A test with all other seats filled concealed this problem.

**Retest passed.** Guest 1 kept B White through the refresh. On a second refresh Guest 2 joined before Guest 1 returned and took B Black. Both people kept their numbers. A subsequent swap between Guests 2 and 3 gave the host a different teammate and both boards played e4 d5.

With a Russian host as A Black, disconnecting the teammate now shows «Место напарника сохранено. Пригласите соперников.» Another player joined as A White. **Open seat** let that player move to B White. The returning guest then took the available A White seat.

### 3. Moves hid the partner’s request

Play **1. e4 d5 2. Bb5+** on B. Have B Black open **Moves** and A White ask them to wait. The original move list stayed unchanged until B Black closed it.

**Retest passed.** A gold «Просьба напарника · Подожди» appeared above the Russian move list. Withdrawal removed it without disturbing the record. Tapping a second request opened Team signals. The English-speaking host saw “You asked · Wait · OK” after the reply. The button and move list fit together at 320 × 568.

### 4. Rematch vanished when a voter disconnected

After B White resigned, all three guests voted for another game. The host saw “Rematch · 3/4”. Reloading one guest left only Room and Moves on the host’s result screen, with no reason for the missing option.

**Retest passed.** The host now saw “Rematch · 2/4 · Waiting for players…” and the returning guest saw «Реванш · 2/4». The host and that guest voted, and all four players entered round two.

## More play checks

| Lineup | What worked |
| --- | --- |
| Four people online | B Black was in check with two Black pawns available. The chooser distinguished Джем and Бо by name. The second pawn stayed selected through B White’s reload, then blocked with P@c6. After Bxc6+ bxc6, B White left voluntarily. A new guest joined the current board at **3… bxc6**, correctly on move. Resignation produced the correct two winning and two losing screens. All four played a rematch ending in Qh4# on B. The host restored the completed game after a reload. |
| Two people online against Easy bots | A Black hosted. B White entered the code in Russian at 568 × 320. Both a wait request and a declined knight request were readable together. A Black played d5 and Qxd5. The requested pawn remained available after the guest reloaded and became **1. P@d4** on B. A host reload restored play. Both players voted again after resigning, and the bot answered B’s e4. |
| Four people on one screen | Two pawns crossed from A to B. After B’s **Nc3 Nc6 Nb5 d5 Nd6+ exd6**, switching back to A, playing fxe6 and dropping the captured knight at f6 gave check. |
| Two people on one screen against Easy bots | A Black answered the opening bot move. Tapping the smaller board gave B White the “Напарник” label. Undo removed e4 and the bot’s reply on B. Redo restored both. Switching back showed the A bot’s reply, and a rematch reopened A with the correct human color. |

## Further observations at the time of review

- **Guest setup, medium priority.** A fresh guest entering a Bughouse code had no A or B selector under Cast & photos before joining. The guest became B White and could choose both boards after launch. Give a seated guest access to their assigned board in the lobby, or explain when and where to edit B. I inspected the visible selectors only. No photos were used.
- **Explaining an impossible drop, lower priority.** With two Black pawns in hand after **Nd6+** above, the game let me select a pawn and displayed its portrait but showed zero destinations. The chess rule is correct. A short “A drop can’t stop this check” would help distinguish a knight check from the earlier blockable bishop check.
- **Host reload clears pending requests.** A request for a rook disappeared when the host restored the game. Votes on the completed game also reset on a host refresh. A brief reminder to repeat pending requests or vote again would help.

These last three observations now have [follow-up checks and changes](../room-guards/NOTES.md).

## Repeat locally

Run individual scripts from the project root. Each uses [the local harness](phone.mjs), a separate Vite cache under this folder, a temporary loopback port and no file watcher. The harness uses the shared Playwright browser launcher. Registration is simulated, tabs use the game’s BroadcastChannel transport, the clipboard stays in memory and off-origin requests are blocked. Screenshots in the ignored local folder hide room fields.

```sh
node work/critic-guest-play/lobby.mjs
node work/critic-guest-play/held.mjs
node work/critic-guest-play/dismiss.mjs
node work/critic-guest-play/reserves.mjs
node work/critic-guest-play/updates.mjs
node work/critic-guest-play/rounds.mjs
node work/critic-guest-play/team.mjs
node work/critic-guest-play/team.mjs local
```

I used Chromium 148 on Linux with touch emulation and reduced motion. Players tapped the visible controls and projected board coordinates. The bot script reads legal moves to choose replies. Bot choices vary. These runs cover room behavior on one machine. They leave real phone hardware, remote networks, Wi-Fi pairing and the public service untested.
