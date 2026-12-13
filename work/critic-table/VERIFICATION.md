# Keeping the score while someone is reading

The game has two copies of the moves. The room accepts moves in order, even while a player is in a menu. A second copy follows the pieces through their gestures and dialogue on this device. Reading the record used to freeze that copy and the saved game with it.

* Use [the latest confirmed record for this round](../../src/ui/record.ts) when saving. The host, guest and recovered room keep the round number on each record. Leave a local game, a later round and a finished score alone.
* Add new moves in gold and give the result or last move its own status line. An example is «Доска B · Белые сдались · Ваша команда победила!» Existing replay buttons stay put. New ones appear after the local animation has played. The Banter tab only includes lines that reached the board.
* [The original regression](record.mjs) tapped through Fool’s Mate at 375 × 700 in Russian. The host PGN exported during the interruption now matches the one saved after re-opening the panel. Input, earlier shots and logs are kept locally.

## Browser checks

With the application served at `http://127.0.0.1:5628/`, run `LOCAL_ROOM=tabs node work/critic-table/pulse.mjs team` from the repository root. Other options are `four`, `mate` and `960`. This route uses tabs with external connections blocked. The same script without the environment variable uses the published site and isolated browser profiles to play a private test game.

| Table | Check while the panel is open |
| --- | --- |
| Two against bots | Read A. Let the teammate play on B, watch a bot reply, change to B and then Banter. Compare downloads before and after the animation and check replay buttons. |
| Four people | Open before anyone moves. Let B play 1.d4 d5 and resign while the panel is open. Confirm that B's White resignation scores for A's White team. |
| Classic | Keep focus on a replay button during mate. Export the mate and compare the second game across both seats. |
| Chess960 | Export the first opening castle in position 3. Check both castles and a resignation. Then resign before the first move of the next round and save the score. |

All twelve combinations of the four scenarios and three local engines passed. Chromium and WebKit also checked for individual replay buttons after the teammate's moves. The [separate lobby checks](../rejoin-signs/NOTES.md) cover guest recovery, reassignment and the warning before a pending swap is cancelled. These checks used software rendering and desktop browser emulation. During an outage a tab can only save moves it has received.
