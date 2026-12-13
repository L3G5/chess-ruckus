# Multiplayer on GitHub Pages

On 13 December 2026 I tested the [public site](https://l3g5.github.io/chess-ruckus/). Every player used a separate temporary Playwright profile on one Linux machine. I opened one private room at a time and invited only those test players. I used the public English and Russian controls, keyboard square labels and downloaded game records at 1280 × 800 and 390 × 844 with reduced motion.

## Keeping the same seat after a failed connection

The follow-up tests in this section used the deployed entry script `index-DwmI4HPB.js`. The earlier tests below used `index-BNbd0FSd.js`.

**After an error in Classic**, the Chromium host reloaded the original game tab, chose **Resume as host**, and opened Room to verify Black’s seat was held. The Firefox guest clicked **Reconnect** on the existing error screen. The game returned in 3.4 seconds. The players kept their original White and Black seats. Before the host reloaded, Firefox had reported a WebRTC ICE failure and the guest had seen the service unavailable message 20.7 seconds after Join.

**Before trying to rejoin**, the Firefox guest reloaded and waited at the join form. The host then reloaded the original tab and chose **Resume as host**. After the host confirmed Black’s seat was held, the guest chose **Join room**. The game returned in 3.4 seconds.

In both cases the players kept their original tabs, invitation and seats. The PGNs saved before and after the interruption matched byte for byte. Both players continued from 1. e4 e5 with 2. Nf3 Nc6 and saved matching records again.

**In four-player Bughouse**, all three guests reloaded their original tabs and waited at the join form. The Chromium host reloaded the original tab, chose **Resume as host** and saw all three seats held. The Firefox guest on B Black rejoined first in 3.5 seconds. The Chromium guests on A Black and B White then rejoined in 2.6 and 2.9 seconds. Each player’s Room panel showed their original seat. All four saved BPGNs matched before and after the interruption.

B Black still had Джем and Сэл in that order. The player chose Сэл from the second slot for P@d5. B White’s cxd5 delivered Сэл to A Black. P@d3 and cxd3 brought Сэл back to B Black in the second slot. All four saved the same record again. Nobody opened a seat, left the room or used a replacement profile in these three tests.

## Firefox guest recovery

**Reproduction in Classic.** Host in Chromium 148, open its invitation in Firefox 146.0.1, play 1. e4 e5, reload Firefox and click Join room once the host shows Paused. The first join took 5 seconds. On rejoining, Firefox reported a WebRTC ICE failure after 12.9 seconds. After 20.5 seconds the room showed “The connection service is unavailable.”

**Replacing a guest.** The disconnected guest chose Leave room. The host chose Room → Open seat. A new Chromium profile opened the same invitation. Both players saved matching PGN with 1. e4 e5 and continued with 2. Nf3 Nc6.

| Guest and action | Observation |
|---|---|
| Firefox, Classic, fully restarted guest after Open seat | The original guest clicked Join 1.0 seconds after the host paused. That failed. The host opened the seat, I closed the separate Firefox process, launched Firefox again and used the same invitation. Firefox reported ICE failure 16.9 seconds after Join and 12.7 seconds after Reconnect. |
| Firefox, Bughouse, two Chromium and one WebKit peer | Two same-tab reloads failed. In the second run, Join and two manual Reconnect attempts each produced an ICE failure after about 13 seconds. All three other players were still paused after 88 seconds. |
| Firefox, Bughouse, three Chromium peers | Host paused 1.3 seconds after reload. Join immediately afterward produced the same error. After Open seat, a new Firefox profile in the same process failed on Join and Reconnect. |
| Firefox entering an already occupied Bughouse room by code | One initial join also failed. This issue can occur before any reload. |
| WebKit 26.0, Bughouse, three Chromium peers | Host paused 1.5 seconds after reload. Join immediately afterward restored both named reserve pawns in 4.5 seconds. |

These observations establish a connection failure in this environment. They do not identify the underlying network cause.

## Four-player Bughouse

Four Chromium profiles connected by opening the invitation, entering the room code and pasting the link. A Black and B Black declined one seat swap and accepted a second. Both players kept their new seats into the rematch.

Both boards opened with e4 d5. After B White’s Bb5+, B Black requested a pawn in Russian. A White saw the request in English and replied OK. Neither opponent’s signal panel, badge, button label or live announcement showed the request or reply. I also checked the other team’s request and reply.

A White kept e4 selected and played exd5. Delivery cleared the request. B Black blocked check with P@c6. B White’s Bxc6+ returned the same pawn, Джем, to A Black. B Black’s bxc6 delivered the requested bishop, Quill, to A White. After A Black’s Qxd5, B White played P@d7+ while A White had the bishop selected. A White then played B@b5+. All four BPGNs matched. A Black resigned. Each screen showed the correct team result. All four voted to play again. All reserves and requests cleared, and the second-round records matched.

**Picking a specific pawn.** With WebKit as B Black, A played 1. e4 d5 2. exd5 c6 3. dxc6 while B White played c4. After rejoining, B Black chose Сэл, the second of two pawns, and played P@d5. B White’s cxd5 sent Сэл to A Black. P@d3 and cxd3 returned Сэл to B Black, with Джем still first. B continued 2… e5 3. f3 a6 4. g4 Qh4#. All four saw the correct result and saved identical BPGNs.

## Other games

- **Two friends against Easy bots.** The Russian host played A Black and the English guest B White. They exchanged simultaneous requests, refusal and cancellation. A’s dxc4 delivered Lou for B’s P@d4. B’s dxc5 sent Тед to A for P@d2+. The bot replied Nbxd2. Both BPGNs matched after 15 half-moves and again after resignation and rematch.
- **Classic.** Chromium and Firefox completed 1. f3 e5 2. g4 Qh4#. Both PGNs matched after mate and again after 1. e4 e5 in the rematch.
- **Chess960.** WebKit and Chromium played 1. O-O O-O 2. d4 d5 from position 3. Keyboard labels confirmed kings on g1 and g8 and rooks on f1 and f8. Results and both rounds’ PGNs matched.

## Repeat

Run individually from the project root. These tests contact the public site and open real private rooms. The bot test uses the local chess rules to respond to the visible last move. Bot lines vary.

```sh
node work/critic-publicroom/four.mjs
node --import tsx work/critic-publicroom/team.mjs
node work/critic-publicroom/variants.mjs firefox
node work/critic-publicroom/variants.mjs 960 webkit
node work/critic-publicroom/pawns.mjs webkit
node work/critic-publicroom/pawns.mjs mixed
node work/critic-publicroom/pawns.mjs firefox replace
node work/critic-publicroom/rejoin.mjs firefox
node work/critic-publicroom/rejoin.mjs firefox restart
node work/critic-publicroom/resume.mjs failed
node work/critic-publicroom/resume.mjs
node work/critic-publicroom/resume.mjs four
```

Set `RUCKUS_DRIVER` to the Playwright module matching the guest binaries when necessary. Use `RUCKUS_WEBKIT_EXECUTABLE` or `RUCKUS_FIREFOX_EXECUTABLE` for custom launchers. In the pawn test, `mixed` includes both Firefox and WebKit. Adding `webkit` puts WebKit in the reloading seat. The `replace` option also tries a fresh guest profile in the same browser. Screenshots go in `screens/`.

These tests cover the normal UI and separate profiles on one network. They do not establish confidentiality from the host or connectivity across unrelated networks or physical phones.
