# What a player gets to see

Baseline recorded December 12, 2026 at 22:47 UTC. The Chromium check finished at 22:49 UTC, with selection still dismissing speech. This is a review of that build. The source hashes are in `baseline-hashes.log`.

## Verdict

Keep the ordinary frequency. The best laughs come from somebody getting caught doing exactly what their job, fear or vanity makes them do. In Classic game 4 the pawn who wants a crown meets the pawn who streams everything. A camera filter gives Dot her promotion. In game 5 the rival sopranos accept a duet on separate nights. They could never share the spotlight. Both readings work in English. These are the scenes I'd remember as belonging to this cast.

The obstacle is learning who these people are through play. In game 4, as soon as Dot gets her next speaking part, six half-moves later, she's lured by a permanent job. Fizz gets a runaway tail, ice and a half-finished jump. They're amusing turns. An audience who missed the cast sheet would have little reason to connect any two of them. More individual bits in the same lottery would make this worse.

## First priority — let the reply land

The old `Session.select` called `voice.hide()`. The record already held both lines. At 3.2 seconds before selecting a piece, the cost was concentrated almost entirely on the computer's half of a game.

| Through 48 half-moves on A | Classic | Chess960 | Bughouse |
|---|---:|---:|---:|
| Accepted speaking turns, excluding opening | 442 / 1,879 | 407 / 1,875 | 442 / 1,677 |
| Replies visible for under 1 second after a computer move | 63 / 149 | 41 / 120 | 93 / 174 |
| Same after a player move | 1 / 112 | 0 / 89 | 1 / 122 |
| Staged two-person exchanges with under a second for the reply, both colors | 41 / 77 | 23 / 57 | 70 / 148 |
| All two-line scenes whose reply never appeared at the brisk 1.2 second pace | 97 / 261 | 73 / 209 | 139 / 296 |

One second is a diagnostic threshold. Some one-word replies will read faster. In the 6.5 second run just two replies disappeared, both overtaken by checkmate. Letting the result take precedence seems right. Preserve the complete record.

**Chromium verification.** Modern set, Russian, defaults otherwise. Game 14 plays `1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nbd7`. Port asks for a hoof tap at the first hint of fear. Julep has already dug a hole. It takes until 2,580 ms to reach the answer. Selection clears it at 3,200 ms. The archive still lists all five lines. See `browser.log` and `screens/stable-{1200,3100,selected}.png`. The comedy needs the answer and the frightened horse together, especially in English where the digging is a physical exaggeration. Preserve reading time through selection and move the caption away from legal targets. Keep the board responsive.

## Second priority — give a regular a second appearance

The counts below use an intentionally narrow, reproducible signal for a personal line. It is either one of the speaker's four profile texts or an exact named rivalry. A generic bishop line might also suit a particular bishop. A serial can give an actor a second appearance independent of their biography. The figures measure use of those two specific pools, not whether a scene is funny.

| Per 40 games, excluding the opening | Classic | Chess960 | Bughouse |
|---|---:|---:|---:|
| Games without either kind of personal scene by ply 16 | 26 | 34 | 30 |
| Games without either kind through the sample | 14 | 21 | 20 |
| Actor and game combinations with two personal scenes | 0 | 0 | 0 |
| Actor and game combinations with two speaking turns of any kind | 138 | 116 | 146 |
| Same Russian words across Court, Medieval and Modern with the same random choices | 330 / 442 | 297 / 407 | 367 / 442 |
| Serials started, then finished within the sample | 18 / 51 | 17 / 52 | 6 / 31 |

Including the opening leaves 12 Classic games without either personal scene and one actor with two. Festival shares the Court book. Through a game the costumes and voices can change much more visibly than the writing. Serials do help. Among serials started by ply 18, 14 of 28 Classic, 13 of 27 Chess960, and 3 of 19 Bughouse got an ending. The cap truncates future resolutions. A late middle can also ask a lot of a player. In Classic game 1 Hush's moustache appears on ply 15 and gets trimmed on ply 37.

* Use one existing early quiet slot to reveal a motive for a character who has just become active. Favor a matching later reaction by that same ID within a few moves. Preserve physical reveals, castling, promoted roles and rating gates. Never consume the callback on a declined offer. Avoid changing global frequency.
* The high-value meetings are a returning queen facing the same witness, an aspiring pawn seeing the other side promoted, a knight having to recover from its own boast, and a pair of pawns whose first slap escalates into an interruption. The current `personal()` has two entry points, a subset of captures and opposing adjacent pawns. Ordinary allied encounters cannot draw from that pool. In Classic 57 slaps and 37 queen pranks ran, of which 27 and 13 respectively had words. A tiny recognisable reaction can carry the reminder silently.
* The first two half-moves after a normal opening cannot speak. Fifteen of Classic's 26 eligible pawn reflections happened on ply 2. Only one reflection was actually spoken across all 40 games. Keep that early breathing room. A silent imitation could cover a mirror move if there is no competing prank.

## Third priority — make repeat visitors feel different

Bughouse had 402 drops. Of its 148 staged exchanges, 116 were the same eight delivery premises. Of those, 66 involved a nonpawn, 23 gave check and 54 got less than one second for the reply. Game 14 served six deliveries, two from Inky to Oswald. On ply 16 B@a5 they discussed missing keys. On ply 26 B@f5 the same pair discussed a saucepan. The words differ and the relationship starts from zero. When a piece returns, let one actor remember what the other lost, or acknowledge how little time the visitor spent away. For checking drops, a compact reaction to the arrival itself would fit the urgency. Let a later return displace a generic welcome in the same speaking slot.

The optional Postcards and Housewarmings already show how to do this well. The bishop's newspaper can only produce its scandal by reading diagonally. The stationary Chess960 rook's sunflower makes the king's bows count as days. Those five- and six-beat performances belong in replay. Borrow the precision of their trigger for the shorter live reactions. In Chess960 game 6, index 603, the rook stays on f8 during O-O, but the live answer concerns finding both rooks. The specifically stationary role competes with the entire generic shuffle pool.

## Russian and English checks

* In the Chromium example Julep uses the explicitly masculine first-person «выкопал» in `stable[2]`. The established Russian profile has feminine forms, as documented in `work/ru-identity/NOTES.md`. The speaker is a named person in the human sets. Prefer an ungendered construction for a line shared by different actors. Also review `rim[4–5]`, `twins[3]`, `mirror[1]`, `connected[1–4]` and `openFile[0,2]`. A noun's grammatical gender alone is not a casting error.
* The stronger adaptations re-create the mechanism. In Classic game 4, Nxc5 on ply 29 uses the steam-room reading of «пару» in Russian, then switches to clearing the air in English. The visible steam earns both readings. In the same game, the newspaper rivalry survives translation in two beats. Preserve those.
* The weakest live moments can fit almost anyone. At Chess960 game 1, fxe4 on ply 26, Mae and Len merely disagree about being even. Their actual jobs, coat check and pay negotiations, give them conflicting ideas about what one person owes another. In the case of the two sopranos, neither singer's personality is dispensable. Use that as the test for a personal scene.

## Reproduction and limits

I sampled all three local comedy texts before reviewing the work. No book excerpts, generated dialogue or edits to the game are included.

Run `sh work/critic-repertory/run.sh` from the repository root for a current-code comparison. The script reuses `games.log` locally or regenerates it. Outputs are `after.log`, `after-sum.log` and `after-identities.log`. Run `node work/critic-repertory/browser.mjs` for the Modern Chromium check. The saved baseline files are `audit.log`, `sum.log`, `identities.log` and `browser.log`. The initial model inlined the old selection's `voice.hide()`. The comparison runner now uses the actual `Session.select`. Setting `BASELINE_HIDE=1` restores the inlined selection for an original-source run.

This is a scripted sensitivity check, not data from human users. The engine chose legal depth-one moves, casual White and intermediate Black, with fixed seeds and up to 48 half-moves on A. Bughouse alternates one move per board. Board B can end the game. The ordering is reproducible and omits concurrent animation or search delays. The normal RU run assumes the opener appeared, then a White selection 1.2, 3.2 or 6.5 seconds after a computer landing and 400 ms to commit the move. The model exercises Session, Director, Show move and finish, and Bubbles timing using a 20 ms virtual clock. Drawing, caption positioning and audio output are stubbed. It counts caption intervals, including fade time, not eye tracking. One browser example checks the actual display. English readings were reviewed against the paired scripts. The table reports Russian timing. No extra actor was credited merely for a portrait, silent gesture or replay invitation.
