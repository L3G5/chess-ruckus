# Result and finale playtest

I reproduced three issues, reported them to the integrator, and verified the fixes in fresh Chromium sessions.

| Issue | Reproduction | Verified behavior | Evidence |
| --- | --- | --- | --- |
| Two undos per click | In a same-device Classic match, play 1. f3 e5 2. g4 Qh4#. Open Watch finale, press Escape, open Moves and click Undo once. | Four plies become three. Y restores the mate. The earlier build reduced four plies to two. | Before (`pre-fix-undo.json`) and after (`chromium-undo.json`) |
| Online rematch availability | The guest leaves while the host watches a finale. The host presses Escape, then a replacement guest joins. Also try returning to Result after casting a vote. | The host regains the Rematch button as the seat fills. A player who voted sees the vote count (`screens/chromium-four-ready.png`). | Before (`pre-fix-room.json`) and after (`chromium-room.json`) |
| Language toggle lost pointer release | Click the center of EN in a Russian guest invitation at 360×640 with reduced motion. | The interface switches to English and the guest can join. | Original click log (`first-attempt-room.json`) and two-tab rerun (`chromium-room.json`) |

## What I exercised

- Four-player Bughouse (`chromium-four.json`) ran over local BroadcastChannel tabs. I played 1. f3 e5 2. g4 on B. On A I played 1. e4 e5 2. d4 Qh4 3. g3 Qg4 4. Qxg4. Black's captured queen transferred to B, where Q@h4# ended the match. All four tabs identified the correct winning team (`screens/chromium-four-aw.png`), chose the board B kings (`screens/chromium-four-finale.png`), and replayed the transferred queen (`screens/chromium-four-drop.png`) with its original A:d8 identity. All four votes started a second round. Resignation on B then reversed the winning team.
- Two-player Classic (`chromium-room.json`) covered a host who returned to Watch finale after voting. The guest's vote dismissed the film and started a new game in both tabs. The guest then resigned and left. A replacement joined, and round three worked. When the host ended the room while the replacement watched a finale, the guest later left through Room and started a playable local game.
- Local play at 320×568 (`chromium-local.json`) covered two uploaded test portraits (`screens/chromium-local-finale.png`), a set change (`screens/chromium-local-modern.png`), English and Russian controls, crop and removal, reduced motion, step controls, Esc through script and expanded view, and chatter off (`screens/chromium-local-newstyle-finale.png`). The test used generated color markers as private portraits. No new audio sources started while muted. The preview link had only clip, lang, set and take fields. Test code read the link locally.
- A timing test (`chromium-race.json`) opened Result before the mating move finished animating. Full-motion playback began automatically. Closing the film and result let the board finish the move, including its final speech bubble. The result dialog did not pop up again. A loop at 1.5× and the next game both worked.
- The standalone build played Fool's Mate with keyboard board input in Chromium (`chromium-file.json`), Firefox (`firefox-file.json`), and WebKit (`webkit-file.json`) at 568×320. I used touch to start the reduced-motion scene, replayed the decisive move, returned to the finale, switched languages, exited the script and enlarged view, and played e4 in the rematch. All three recorded zero network requests. Chromium and Firefox ran offline. WebKit blocked HTTP and HTTPS because the browser's offline setting also blocks file navigation.

## Remaining observations

In the tested builds, keyboard activation of Watch finale replaced the dialog contents and left focus on the document body. The same happened when switching between the last move and the finale. Space and Escape remained functional. Escape back to Result restored focus to Watch finale. A direct focus move to the visible playback control would make the next Enter press useful.

The WebKit landscape view (`screens/webkit-file-finale.png`) had nine pixels of vertical overflow. The Result label remained readable and the last-move control was fully visible. The screen sizes were emulated. This review covered same-browser multiplayer and local playback only.

## Rerunning

From the project root, run `node work/critic-result/undo.mjs`, `room.mjs`, `four.mjs`, `local.mjs` or `race.mjs` using the same directory prefix. For the standalone checks, run `npm run offline` then `node work/critic-result/file.mjs`. The shared browser helper accepts RUCKUS_BROWSER, RUCKUS_DRIVER and RUCKUS_EXECUTABLE for alternate browser installations. The multiplayer tests disable WebRTC and the Vite harness blocks requests outside its own local server.


Images, raw match logs and render measurements stay in the local review folder. The scripts above can produce fresh copies.

## Follow-up

The result now sends keyboard focus to the poster's Play scene button if visible, otherwise to Play or Pause on the transport. The last move and finale links return the keyboard to the new playback controls. A short landscape view gains twelve pixels by borrowing space from the outer margins. The 568 × 320 check in WebKit now measures 299 px of content in a 299 px area. Replaying the last move fits in 297 px. The offline checks also passed in Firefox and Chromium.
