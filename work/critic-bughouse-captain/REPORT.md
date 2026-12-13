# Bughouse playtest on 13 December 2026

I played the local development build before the handoff change. Both human lineups could complete games. The clearest defect was a delivery cue that pointed at the wrong board during a shared-device switch. The piece itself always reached the right reserve.

## Reproduce the delivery cue

1. Use a 390 × 844 window, Full motion and **New game → Same device → Bughouse → 4 players**. I used Medieval with the default board rotation setting.
2. Play **A 1. e4 d5 2. exd5**. Press **B** as soon as the capture starts.
3. When B fills the screen, inspect the miniature marked A and the Black reserve below B. Repeat with Reduced motion.

On Full, the pawn continued toward the center of miniature A. A gold outline stayed on A even though both A reserves were empty. The live announcement said “Board B · Black reserve + Pawn” and B showed the pawn. The wrong outline was still present 900 ms after switching. Reduced skipped the flight and showed the same wrong outline. See the local captures in `screens/full-switch.png`, `screens/full-after.png` and `screens/reduced-after.png`.

I also got the reverse direction by capturing on B and clicking the miniature while the capture played. In `screens/shared-return.png`, the pictured pawn is available on A while the miniature B gets the visual cue.

**First priority** is to keep the delivery cue attached to its destination through a board switch. The original `Session.landed` computed the 810 ms flight against the miniature’s current bounds. `Hud.received` marked the same element for 1750 ms. `Session.switchBoard` then gave that element to the other board. Cancel or redirect the old flight and move any remaining highlight to the receiving reserve. Preserve immediate control of the new board. Switching quickly is useful when the partner needs a block.

**Second priority** is a small live update during match replays. B Black paused a replay while in check with a request outstanding. Two captures arrived on A. The replay stayed on screen without an indication that the pawn was ready. Returning showed the pawn immediately. The Moves panel already handles fresh arrivals well. A short “Pawn ready on B” or «Пешка на доске B в резерве» with a return action would help a teammate in check. This is a usability suggestion. See `screens/four-paused.png`, `screens/four-receipt.png` and `screens/four-live-record.png`.

## What worked at the table

| Game | Observation |
| --- | --- |
| Four separate Chromium profiles | Seats filled in order A White, B Black, A Black, B White. Both boards opened with e4 d5. B White played Bb5+. B Black asked for a pawn in Russian. A White saw the request in English, acknowledged it and kept e4 selected. |
| A delivery during replay | While B Black paused the Bb5+ replay, A played exd5 Qxd5. B Black returned, saw the local portrait on the pawn and blocked with P@c6. Bxc6+ sent that actor back to A Black. After bxc6, B@b5+ on A drew another P@c6 with the same actor. |
| Live record and finish | B White played P@d7+. B Black kept Moves open while A White played Bxc6+ and A Black resigned. The record highlighted the incoming capture. All four BPGNs matched across 14 half-moves and the result was 1-0. |
| Two people against Easy bots | A Black and B White passed a pawn each way and each played a drop. Wait, acknowledgment and piece requests worked in both languages. Changing the English host’s language to Russian in the paused drop replay preserved the pose. Both players received the correct loss after A Black resigned. Both exports matched in each 17-half-move game, once with two Chromium profiles and once with a Firefox guest. |
| Shared device, four players | A e4 d5 exd5 e6 dxe6 sent two Black pawns. B e4 opened the choice between Джем and Бо. Choosing the second by photo, playing P@d5 and answering exd5 returned Бо to A. Dropping P@e7, switching, undoing and redoing kept the actor intact. A separate B f3 e5 g4 Qh4# game correctly reported Black’s win on B after switching back to A. |
| Shared device, two against bots | A White played e4 and B Black answered the other bot’s d4 with e5. Both bots replied. Changing language preserved the five half-moves. |

The reserve picker made two pawns easy to tell apart. The same local portrait reappeared in the drop replay and the Banter card for «Пешка с пересадкой». Бо and the king discussing a pocket button made it clear that this was the pawn the players had just sent. See `screens/shared-reserve.png`, `screens/shared-replay.png` and `screens/shared-banter.png`. Comedy choices can vary between games.

## Repeating the checks

Run these from the repository root with Playwright installed. Each script starts a loopback Vite server with file watching off and uses a dedicated cache. The handoff probe reports the visible board, live announcement, highlighted element and whether the flight ends in the miniature. It prints observations on either version of the game.

```sh
node work/critic-bughouse-captain/handoff.mjs full
node work/critic-bughouse-captain/handoff.mjs reduced
node work/critic-bughouse-captain/four.mjs
node --import tsx work/critic-bughouse-captain/team.mjs
TRY_FIREFOX=1 node --import tsx work/critic-bughouse-captain/team.mjs
node work/critic-bughouse-captain/shared.mjs
```

I used Chromium 148 and Firefox 146. The installed Playwright driver initially failed to create a Firefox profile. The successful retry used a compatible driver and executable, selectable through `RUCKUS_DRIVER` and `RUCKUS_FIREFOX_EXECUTABLE`. Automated players used the visible controls and board keyboard navigation. The bots script follows the public last-move labels and reconstructs legal positions locally. Bot replies vary.

All rooms used direct WebRTC on one machine with separate profiles, a private in-memory clipboard and external page requests blocked. The photo fixture was a screenshot of a game medallion uploaded through Cast & photos. Phone sizes were browser viewports. Physical phones, separate routers and public room services remain untested in this pass. Screenshots are local and ignored by Git.
