# Could I show a friend the joke I just saw?

**Release judgement.** I would play this with a friend tonight. I would fix the first issue before promoting the share button. The other four are improvements to an already playable game. The clearest laugh was seeing the king waving an egg at the queen after losing in two moves. I could slow that exchange down and switch languages while both actors kept going.

## Five problems, in order

### 1. Copy can silently change the punchline

On the phone I played 6.O-O, opened its two lines in Moves → Banter and copied the replay. Rita and Edwin discussed a summer residence (`screens/en-cas-replay.jpg`). A fresh browser got Rita asking for a signature (`screens/en-received-castle.jpg`). The copied query was `?clip=castle&set=court&take=1797752358&lang=en`. Adding `&line=1` restored the exchange in English (`screens/en-castle-line1.jpg`) and Russian (`screens/ru-castle-line1.jpg`).

The same surprise can have another cause. Len celebrating a hit (`screens/en-replay-copy.jpg`) became Mae asking about palm reading (`screens/en-received.jpg`). Len's line referred back to a missed slap. It lives outside the usual capture script.

**Change.** In [the link builder](../../src/library/library.ts), include Specials when matching both recorded lines against clean public scripts. When the dialogue has no public match, label the action “Copy scene only” / “Только сценка” and warn that the lines will change. Keep match state, photos and private lines off the link. The Bughouse example (`screens/ru-bug-copy.jpg`) already preserved both lines (`screens/ru-bug-transcript.jpg`) with a fresh cast.

### 2. Three pawn captures looked like the same joke at first

I played 1.e4 d5 2.exd5 c6 3.dxc6 bxc6 with chatter on Often. None of those captures had its own dialogue in this run. The pawns met, raised their hands and one disappeared. The closer view confirmed three distinct actions.

| Capture | Actual replay | What I could pick out |
| --- | --- | --- |
| exd5 | Next in line (`screens/desk-en-replay-ex.jpg`) | The line forms briefly as the pawns turn together (`screens/desk-en-exd5b.jpg`). |
| dxc6 | Rock, paper, payroll (`screens/desk-en-replay-dx.jpg`) | A fist facing an open palm is clearest on the board (`screens/desk-en-dxc6a.jpg`). |
| bxc6 | The secret handshake (`screens/desk-en-replay-bx.jpg`) | Two palms meet overhead. |

**Change.** Give the queue a longer side-by-side wait with an exaggerated look at the wrist. Hold the rock and paper apart long enough to read the winner. Keep the high-five as the handshake's signature. These should each make sense with sound and captions off. Big props already read well, like the skis (`screens/en-nc3.jpg`). The bottle (`screens/en-nf3.jpg`) is much harder to spot at board scale than in the viewer (`screens/en-bottle-service.jpg`). Offer the existing ordinary move close-ups (`screens/en-phone-comedy.jpg`) from replay when a player wants a closer look in subsequent turns.

### 3. The best joke disappears on rematch

I saved the PGN after the duck joke (`screens/desk-en-result-banter.jpg`), then chose Rematch. The record contained just the next opening line (`screens/desk-en-after-rematch.jpg`). The PGN correctly saved the chess moves. Closing and reopening the library also took me from a specific knight routine (`screens/en-bottle-compare.jpg`) back to the first prank (`screens/en-library-reopen.jpg`). Browser bookmarks are unreliable here. Starting at castling, I switched to a pawn scene (`screens/ru-q-copied.jpg`). Copy produced its own link, but the address bar still pointed to castling on reload (`screens/ru-q-reload.jpg`).

**Change.** Put a star beside Copy and a Saved / Избранное filter next to search. Store only the selected public scene, set, take and clean line index on the device. Render its name and dialogue in the current language. Allow removal. Keep the exact game-only version in the current record while available.

### 4. Replay hides how many different actions I can watch

For the three captures above, Moves (`screens/desk-en-record.jpg`) gave me notation. Banter (`screens/desk-en-banter.jpg`) gave me the other moves that had dialogue. I opened each capture separately. The three numbers were 11/15, 06/15 and 01/15, positions in the list of all pawn captures. The recorded move (`screens/desk-ru-replay-bx.jpg`) offered Another take. Only after leaving the recorded performance did I see Compare 1/3 (`screens/desk-ru-extra-bx.jpg`). On a phone, three separate counters can all read 3/3 (`screens/ru-q-compare.jpg`).

**Change.** Add a short routine title beneath each capture in Moves. Offer “See all 3” / “Все 3 сценки” on replay, opening the existing pair results (`screens/ru-q-pxp.jpg`) with a way back. Keep Another take for a new performance of the same action. Label the speech counter “Lines” / “Реплики”.

### 5. Exact search missed a line I had just read

The record (`screens/ru-banter.jpg`) knew Len's line. Searching in English (`screens/en-q-that.jpg`) or in Russian (`screens/en-q-teper.jpg`) returned no scenes. The library did find the castling quote (`screens/en-q-hide.jpg`), a character sketch (`screens/en-q-sins.jpg`) and a Russian prop query in English (`screens/en-q-pawn.jpg`). A new player has little reason to know which lines only live in the match.

**Change.** Include a “This game” / “В этой партии” section for matches against the visible Banter record in either language. Route those hits to the existing replay cards. As a smaller first step, give the empty search state a link to Banter when the match has dialogue.

## Scope

I used Chromium 148 with fresh Playwright contexts on loopback Vite, with watching disabled, a dedicated cache and outside requests blocked. I played on the board using touch or mouse. Choices of dialogue and routine can vary. These are observations from one player on emulated screens. I did not test online connections or physical phone performance.

| Screen and setup | Session |
| --- | --- |
| 390 × 844 Russian (`screens/ru-setup.jpg`) | Ebony Classic on one device, normal chatter. 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.Nf3 Bf5 5.Bc4 Nf6 6.O-O. Switched to English in replay. |
| 390 × 844 English (`screens/en-bug-setup.jpg`) | Four local seats, Medieval, both extra close-ups enabled. A played 1.e4 d5 2.exd5. Switched to B and played 1.e4 P@d5, then watched the delivery exchange (`screens/en-bug-banter.jpg`) in both languages. |
| 1365 × 768 English (`screens/desk-en-setup.jpg`) | Classic on one device, 21st century, the three pawn captures above. |
| 1365 × 768 Russian (`screens/desk-ru-setup.jpg`) | Fantasy, 1.f3 e5 2.g4 Qh4#. Watched the finale (`screens/desk-ru-result.jpg`) enlarged at 0.25× in Russian (`screens/desk-ru-finale-wide.jpg`) and English (`screens/desk-en-finale-wide.jpg`). |

The supplied comedy reading informed three checks. Can I describe the action in a sentence? Can I tell who is speaking? Does the payoff survive a replay? Screenshots are local files in the ignored `screens/` folder.
