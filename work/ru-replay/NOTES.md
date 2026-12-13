# Which move was that?

13 December 2026. A [first visit in Russian and English](../critic-discovery/NOTES.md) turned up a problem after 1. e4 c5 2. d4 cxd4. The pawn finished speaking after the capture. Playing the latest move gave a silent handshake. The dialogue about the crown filter actually belonged to 2. d4.

The scene now has a single replay button for the whole exchange, with the move and title at the top. Both lines are part of that button. A screen reader gets the action and move as its name and the dialogue as the description. In Bughouse, the board letter comes from the recorded turn, along with the full move number and the side that played. A greeting before the first move remains plain text.

Match remarks by object identity. An index into a single board's moves could point to a different turn after a partner plays. A full move number alone could be shared by four different turns in Bughouse. The index into the whole match is used only for navigation. Serial, personal and choreographed exchanges still play their specific performance. Other lines now play the move or capture with its original cast and words. Unheard proposals are never filled in.

When there were no audible lines, list an actual recorded reaction under the move. This includes silent pat-a-cake after 1… e5. Turning off the physical comedy hides it. Censoring the banter also removes gated lines from the record and replay. The controls restore focus to the same part on return.

## Checks

- The discovery cases now have tests for «Первый блин» after 3. Nxe5 and the camera exchange under 2. d4. The browser tests click the reply and verify the original participants, words, timing seed, unchanged match and focus. Six layouts per browser cover a 320-pixel phone, landscape, desktop and both languages. Chromium, Firefox and WebKit passed.
- The silent-scene test uses an actual pair of pawns from the game and checks there are no invented captions. The role and seed probes for the original three slaps and three queen imitations now pick those performances explicitly from the expanded cast. The language test gives the pawn enough space for its solo line and checks that removing its photo clears the replay.
- Daily checks can run entirely on the local Vite server. Images go into the local `screens` subdirectory.

```sh
node --import tsx --test work/ru-replay/replay.test.ts
node work/ru-replay/verify.mjs
node work/critic-library/gates.mjs
node work/critic-library/replay.mjs
node --import tsx work/russian-comedy/variant-live.mjs
```
