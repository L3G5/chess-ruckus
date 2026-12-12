# Chess Ruckus multiplayer review

The seven actionable problems I reproduced passed focused browser retests after the parent agent's fixes. I found no remaining game blocker in these scenarios.

I tested both sides of Classic and Chess960, four-player Bughouse, and Bughouse with two people playing opposite colors against two bots. I used touch-capable Chromium, fresh random room codes, same-profile tabs, and Vite with HMR off. The main tests used reduced motion, with a full-motion pass for interrupted moves. The touch viewports included 320 × 568, 390 × 844 and 844 × 390. These probes cover the browser UI and BroadcastChannel transport. Remote WebRTC, real device suspension, and other browser engines were outside this run.

## Issues found and verified after fixes

| Reproduction | Impact before the fix | Verification |
| --- | --- | --- |
| Four tabs. On A play a4 h5 a5 h4 a6 h3 axb7 hxg2, then select b7 and a8. Play B e4 while A chooses a promotion. Tap Queen on A. | Choice closed silently and the pawn stayed on b7. | All four clients recorded B e4 then A bxa8=Q from a single tap. See four.log and recheck.log. |
| Same device, turn board on. Play e4 and immediately apply Settings during movement. | Black's turn still faced White. | After applying Reduced motion the board faces Black. See local.log and recheck-local.log. |
| Same device, four players. Black mates on B with f3 e5 g4 Qh4#. Dismiss the result and switch to A. | Header read “Black wins” even though White on A won. | Header now says “Black wins on B”. See screens/after-local-four-on-A.png. |
| Same device, A White vs bots. Move immediately before the other bot's opening, wait for both replies, press Undo, then B. | B sat with White to move and no scheduled bot job. Applying unchanged Settings restarted play. | Switching to B triggered a White bot move. See undo.log and recheck-fixes.log. |
| Host ends the room midgame. Guest opens Room, backs out and tries to resign. | Guest could confirm a meaningless resignation and Room then incorrectly claimed the game could resume. | Resign is disabled, closed room is explicitly read-only and the record still offers Save PGN. See recovery.log and recheck-fixes.log. |
| Vote unanimously for a rematch, make one move and inspect the exported record. | Round 2 was exported as Round 1. | Both Chess960 browsers returned Round 2. See duo.log and recheck-fixes.log. |
| Play A e4. Pause the B Black guest's tab clock, reload and resume the host, release B Black, let a replacement take that seat, and have A Black leave. Resume the original guest. | The returning browser had seat A Black but still showed board B. The only person allowed to move on A could not do so. | The returning guest now sees A Black and a seat change notice. Their keyboard move e5 appeared on the host. See clock.log, recheck-seat-final.log and screens/after-reassigned-guest-plays.png. |

## Other observations

- In Classic I replayed a move as the other player replied, then closed the library and confirmed the live position caught up. Host and guest reloaded their respective tabs and continued making moves. I could read the full current game after the host ended the room.
- Chess960 position 3 allowed both players to castle on their first turn, using the king and rook. Resignation during the other player's replay took effect when they returned.
- With A Black and B White against bots, each player received a reply. The host replayed a partner move while the guest reloaded. Both clients retained all five plies, and resigning on B gave the correct team outcome.
- After three of four rematch votes, the fourth guest could back out and leave. A replacement joined the correct seat and saw the previous result. Their vote started the next round. There is no explicit “Decline” or “Withdraw vote” affordance. The outcomes and votes are visible to everyone in Room.
- On small phones, the board, game record, reserve buttons, and seats remained visible or scrollable. The compact layout hides the partner turn and reserve summary until the partner board is expanded. During a host reload, the guest's last known occupancy remained visible as two checked seats while the connection message reported the interruption.
- On a host refresh, “Resume as host” is focused and visible even at 320 × 568. “Join room” remains the highest contrast action. Giving the saved host's recovery action visual priority would make it harder to miss.

## Repeating the checks

Run the scripts with Node from the repository root, one at a time. The lab uses its own Vite ports and keeps screenshots under screens/. Original logs describe the state observed during development. Use recheck.mjs, recheck-local.mjs, recheck-fixes.mjs and recheck-seat-final.mjs for the fixed behavior. recovery.mjs assumes Resign was still actionable on a closed room, so its final step is obsolete after the fix. Screenshots in this directory use temporary room codes that no longer point to running games.

I retained intermediate probes for reproducibility. sleep.mjs did not keep the background tab suspended. clock.mjs reproduced the seat mismatch using a paused guest clock, although Playwright timed out waiting for the suspended renderer to repaint later. One input test overlapped an in-progress language stylesheet import. The final seat run used unmodified source, including the completed stylesheet, and took its confirmation screenshot on the active host.
