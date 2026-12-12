# Bughouse play review

The main reliability problem was Firefox seat recovery between tabs. I reproduced it in both Bughouse lineups. Local games, legal drops, rematches, and team results held up in normal play.

## Firefox reload

I used a different code for each match and kept the original tabs open. In all of these tests the peers were tabs in the same browser context connected through BroadcastChannel.

1. Create a Russian online Bughouse game, two against bots, White on A, Easy. Join as Black on B in a second tab. Start, play A e4 and let both bots play.
2. Refresh the guest in that same tab and choose **Войти**. Firefox showed **Это место уже занято в другой вкладке**. **Подключиться снова** repeated the message. The host still showed **Все игроки на связи** and 2/2, with no disconnected seat to release.
3. Repeat in new rooms. This happened on all three guest reloads. In the reverse direction, two of three host reloads followed by **Вернуться ведущим** left the restored host at 1/2 and the surviving guest at 2/2 after 9.7 seconds. The surviving guest had no reconnect control.
4. With the other colors, I played B d4 and A …e5. The duplicate message and a false 2/2 persisted through the 80-second check. The host marked the guest absent by 95 seconds. Retrying then restored five plies and the same seat by the 100-second check. Both players could finish and rematch.
5. In a four-human room, I also saw the other three tabs retain 4/4 for 19 seconds after the A White guest reloaded. A second four-player run attempted an immediate rejoin and got the same duplicate message as two-player games. Chromium and WebKit completed this sequence with the same two drops, guest reload, host reload, rematch, and B checkmate.

One possible explanation is a missed disconnect during page unload. The remaining browser then waits for its ordinary 95-second timeout. I did not inspect network traffic. The visible inconsistency and recovery delay were reproducible. A brief local check for a still-responsive participant on rejoin or host return would help. A genuinely occupied seat should stay occupied.

The paired pictures are `screens/firefox-reloaded-guest-1-view-guest.png` and `screens/firefox-reloaded-guest-1-view-host.png`. For the reverse case use `screens/firefox-reloaded-host-2-view-guest.png` and `screens/firefox-reloaded-host-2-view-host.png`. The timing is in `pair-firefox-guest.log`.

## Player controls and accessibility

| Observation | How to see it | Effect |
| --- | --- | --- |
| The enlarged partner board does not pass keyboard focus to its switch button. | Local four players, A e4 d5 exd5. Enlarge the second board. Press Tab, Shift+Tab and B. | Focus stays on the shrink control in every browser. The visible switch button is in the accessibility tree, and its label advertises B. Esc followed by B on the main screen works. |
| Reserve summaries omit the piece type for assistive technology. | Enlarge B in the same position. The WebKit accessibility snapshot reads «Ход белых Белые — Чёрные». On B after White moves, the individual Black reserve button correctly announces a pawn. | A single pawn on the partner board or in the opponent's reserve can be an unlabeled icon. The quantity alone cannot identify a type. |
| The screen-reader announcement retains an outdated move. | Play A e4, then switch to B. Also try undoing a drop, changing language or starting a rematch. Inspect the live output. | The previous position's description and «Ваш ход» remain in the accessibility tree. I did not verify spoken output with a physical screen reader. |
| Rotation can put a portrait next to the opposite reserve. | Local four players, turn after each move, A e4. See `screens/webkit-rotate-A-e4.png`. | White's reserve sits below Black's portrait and Black's reserve above White's portrait. The board, legal side and reserve button colors are correct. |
| The Help button covers the board letter in check. | Russian four-player local game. On A play e4 d5 exd5 Qxd5. On B play f3 e5 g4 Qh4+. At 390 × 844, the first 17 px of the turn label overlap Help. At 428 × 926, the overlap is 16 px. | The B in «B · Шах! Ход белых» disappears. The board is still identified on the player cards. See `screens/chromium-check-390-844.png`. |
| The two partner buttons overlap on narrow landscape phones. | At 568 × 320 the expand control overlaps the switch button by 13 px. The overlap shrinks to 5 px at 640 × 360. | Touching the arrow at the right edge may enlarge the board instead. Both button centers remain reachable. See `screens/chromium-check-568-320.png`. |

## Successful play

- Local four-player games used both orientations, keyboard selection, touch or mouse, transfer from A, Black and White drops on B, undo, redo, resignation, and rematch. In the second local lineup the humans played A Black and B White, with independent bot replies. All three engines passed.
- In a full-motion WebKit game I pressed B during a capture, opened Settings and applied reduced motion. The switch completed. After A e4 d5 exd5 Qxd5, B f3 e5 g4 Qh4+, White could escape by dropping a pawn on g3. Undo restored check and Redo removed it. See `screens/webkit-saved-by-drop.png`.
- To check promoted pieces, play A a4 Nc6 a5 Rb8 a6 h5 axb7 h4 bxc8=Q Rxc8. The captured queen arrived on B as the original White pawn. Dropping it on e4 retained the a2 identity and offered «Обновка» in the record. A Black pawn returned to A after B …P@d5 exd5.
- Four online players used a Russian invite, code validation, pasted links, a seat change, and English on one guest. The host played A Black. Both boards opened together. A White's capture delivered a pawn for B Black. A Black captured on A while that pawn was selected. Both drops worked. Settings on B could stay open while A moved. The full Chromium and WebKit runs restored nine plies on both reloads. When Black resigned on B, both teams saw the right result. All four voted for a rematch, and B f3 e5 g4 Qh4# produced the correct round 2 BPGN score of 1-0 for A White and B Black.
- Chromium retained the keyboard selection through actual focus loss and a queued switch. A temporarily frozen guest caught up to the host's five plies and then moved. A drag retained its ghost until the original tab received pointer release. A physical release in another application was outside this emulation.
- The Chromium layout sweep covered 19 sizes from 320 × 568 to 1280 × 800, including portrait, landscape and tablets. Buttons stayed on screen. Screenshots taken during a resize or modal transition can show intermediate frames. `screens/webkit-landscape-after-rest.png` shows the repainted board.

## Repeating the probes

Run from the repository root with the same Playwright and browser settings as `work/qa/browser.mjs`. The first argument after the script name selects chromium, firefox or webkit. The focus and freeze probe uses Chromium's full browser executable. Use a matching Playwright module in `RUCKUS_DRIVER` and optional `RUCKUS_EXECUTABLE` for non-default installations. Each script starts its own loopback Vite server and blocks external HTTP requests and WebSockets. I read the game's development state for positions, camera coordinates and synchronization. All game interactions went through the UI.

```sh
node work/critic-tables/local.mjs webkit
node work/critic-tables/four.mjs chromium
node work/critic-tables/recovery.mjs firefox guest 3
node work/critic-tables/recovery.mjs firefox host 3
node work/critic-tables/pair.mjs firefox guest
node work/critic-tables/rules.mjs webkit
node work/critic-tables/layout.mjs chromium
node work/critic-tables/blur.mjs chromium
```

Tested Chromium 148.0.7778.96, Firefox 146.0.1 and WebKit 26.0 on Linux. Chromium and WebKit used touch emulation. Firefox used mouse and keyboard at the same screen sizes. Physical phones, OS-level suspension, spoken screen-reader output, public signalling and cross-device WebRTC were outside these tests. The private room codes in the local screenshots have expired. No production files were changed as part of this review.
