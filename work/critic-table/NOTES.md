# Multiplayer play review

The following observations are from before the record and rejoin fixes. See [verification](VERIFICATION.md) for the updated behaviour.

I played an isolated production build from `5eae1af` using Chromium at 1280 × 800 with a mouse and 375 × 700 with emulated touch. Each online game used its own set of local tabs. I blocked nonlocal network traffic and used ordinary controls throughout. The production shell went straight to a computer game with a prominent New game button. That button reliably led to both multiplayer choices in English and Russian.

## First priority — saving a game after the other player moves

**The saved PGN can omit checkmate and declare the game unfinished.** In Russian online Classic, the white host played 1. f3 e5 2. g4 and opened Ходы. Black played 2…Qh4# while the record was open. Black's tab displayed the win. The host's game record stayed on 2. g4 with an enabled Скачать PGN button and no visible indication that anything had changed. The file still ended in `1. f3 e5 2. g4 *`. Closing the record, letting the board catch up and reopening it produced `1. f3 e5 2. g4 Qh4# 0-1`.

The same problem affected an **English Bughouse BPGN** after a rematch against two bots. The host on A opened Moves after 1B. e4. The guest on B played …e5 and the bot replied 2. Nc3. Even selecting Board B in the host's record showed only e4. Downloading then yielded `1B. e4 *`. After reopening, the export contained `1B. e4 1b. e5 2B. Nc3 *`.

The open dialog pauses playback in `src/game/session.ts`. The download in `src/ui/dialogs.ts` uses the local animated match while the online room already knows the newer moves. For an active online match, save the latest accepted room record for this round. Also make a visible notice available to someone reading a paused record, with a way to catch up. Compare all turns and the outcome, since the partner board can change while the local board stays on the same turn. Keep replay indices tied to the moves that have actually played.

Evidence is in `screens/mate-late.png`, `screens/mate-report.png`, `screens/mate-updated.png`, `screens/late-b.png`, `screens/actual-b.png` and `screens/refreshed-b.png`. The four original exports are in `.cache/export-mate.pgn`, `.cache/export-refreshed.pgn`, `.cache/export-team.bpgn` and `.cache/export-team-updated.bpgn`.

## Improvements to guidance

1. **Give returning guests a clear path.** After an in-game reload, a returning guest sees New game, a tip about choosing an open seat, and Join room. Those words made the guest's saved seat feel uncertain in a full four-player game. Pressing Join room did recover the right seat and the pending request. For a remembered guest code, use “Rejoin room” or «Вернуться в комнату» and explain that the game will try to restore the previous seat. The host already has a focused Resume as host button. Compare `screens/reload-guest.png` and `screens/960-host-recover.png`.
2. **Name the winning team in local four-player Bughouse.** After White resigned on B, the headline «Победа чёрных» referred only to the decisive board. The smaller text correctly included White on A and Black on B. Use «Победа чёрных на B» or “Black wins on B” with the existing explanation. Online team results already identified the right team. See `screens/ru-end.png`.
3. **Make shared-device play unambiguous in Russian.** «За одной доской» is natural for Classic. It is confusing to choose a single board while setting up two-board Bughouse. «На одном устройстве» would label the shared device directly. Check wrapping at narrow widths. See `screens/ru-setup.png` and `screens/new-Classic.png`.
4. **Explain what starting does during a seat swap.** The host saw «Все на месте. Можно начинать.» above a guest exchange still awaiting approval. Both statuses and an enabled Start button were visible at once. While a request is pending, tell the host to wait for the reply or clearly identify which seating will apply on Start. I waited for acceptance, so I did not test starting early. See `screens/swap-host.png`.
5. **Keep the starting message clear of the player labels on phones.** At 375 × 700 the initial «Партия началась» overlapped part of the color and turn labels, briefly covering the information needed for the first move. Shorten or suppress this toast when the board already displays the turn. See `screens/mob-black.png`.

## What I played

| Mode | Same device | Online in local tabs |
| --- | --- | --- |
| Classic | Automatic board rotation, Fool's Mate, result and rematch | Russian touch controls, Fool's Mate while host was reading Moves, two exports |
| Chess960 | Position 3, first-move O-O for both colors, automatic rotation and undo | Same opening, host reload, Enter to resume, resignation with the guest viewing Room, two votes for a rematch |
| Four-player Bughouse | Switched to Russian mid-game. A played 1. e4 a6 2. e5 d5 3. exd6 en passant, B played 1. d4 P@d2+. Switched to A, then undid and redid B's drop, resigned and restarted | Cross-language seat swap, request, guest reload, capture, blocking drop, resignation and all four rematch votes |
| Bughouse against two bots | Chose Black on A, switched to B during movement, played both boards and watched the replies | English host and Russian guest on phones. Wait signal, capture request, Qxd5 on B, P@e7 on A and bot Bxe7, enlarged partner board, resignation, two votes and second round |

The most convincing sequence was the four-player rescue. White on A requested a pawn before 1. f3 e5. The guest reloaded, recovered the same seat and still saw the request. After A played 2. g4, B's 1. e4 d5 2. Nf3 dxe4 delivered a pawn. The request cleared. A's 2…Qh4+ displayed check. Selecting the reserve highlighted exactly f2 and g3, the only blocking squares. The drop 3. P@g3 worked. Compare `screens/saving-targets.png` and `screens/saved.png`. The same queen move ended the standard Classic game.

The Chess960 swap animation clearly separated the moving king and rook and completed before the automatic handoff. In shared Bughouse a board switch requested during a move was queued and completed. The short switch notice lingered after the new board appeared. The small partner preview on a phone is best for identifying whose turn it is. The enlargement control made the actual position readable and stayed live.

## Reproduction and limits

Serve a local production build on `http://127.0.0.1:24401/` and run `node work/critic-table/record.mjs` from the project root. The script compares post-mate exports before and after reopening the record. A second fresh run failed the equality check on this build, confirming the issue. See `.cache/test.log`. It uses a fresh context, local room tabs and touchscreen controls. The exploratory input log is in `.cache/steps`. All screenshots are in `screens/`.

These observations cover the tested local Chromium runs. I did not contact public rooms or test remote signaling, different computers, other browser engines, physical devices, audio quality, or real-network latency. The software renderer and multiple active tabs make this unsuitable for timing animation performance. There were no uncaught page exceptions in the exploratory run. I made no game-source edits.
