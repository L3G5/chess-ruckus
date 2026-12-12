# Independent playtest of the live exchanges

I tested the local Vite game in headless Chromium on December 12, 2026. I used mouse clicks, keyboard controls, real menu buttons and the running game loop. For repeatable scenes I also loaded legal positions from `work/russian-comedy/positions.ts` and fixed the Director's draws. Only the geometry, face and menu studies stopped the match clock. I made no changes to game files.

**Verdict after retesting** — I would ship the fixes I tested. The most important change is visible even before reading the line. When the rook and king get close enough for a player to see them, both now have expressions. The strongest reason someone might miss the jokes is still the pace of play. A player who selects the next piece straight away can see only the setup. History recovers the text and the staged performance.

## Findings verified before and after the author's changes

| Priority | Reproduction and impact | Result on retest |
| --- | --- | --- |
| High | In the default court set with Full motion and Close-ups on antics, castle using the second exchange. The king had no eyes, the rook had next to no face, and the queen's crown hid its expression in the mockery scene. The hands moved but the reactions were unreadable. | The raised inlay and wood under the mouth restore the king's expression, rook's smile and queen's frown. See the measurements below. |
| Medium | Same device, Turn board after moves and Close-ups on antics enabled. Castling immediately cancelled the close-up and turned the board, leaving the two actors facing their original screen directions. | Tracking now persists through both lines. On completion the black seat faces the player, measured yaw π. See `rapid.json` and `recheck-rapid.json` plus `screens/turn-1.png` and `screens/recheck-turn-{1,2,3}.png`. |
| Medium | In Fast or Reduced motion, reach Qh4# and close the result with Escape. The result revealed both lines while the setup was still playing. Dismissing it resumed the already-revealed dialogue. | The epilogue still contains both lines. No speech bubble returned on dismissal. See `screens/fast-reappear.png` and `screens/recheck-fast-reappear.png`. |
| Medium | At 375 × 667 with Russian text, play f3 e5 g4 Qh4# and press V. I saw both lines under a single moving queen before choosing Watch exchange. The second speaker was missing. | Replayed the identical sixth mate exchange on a 320 × 568 screen. The move now has no premature text and offers both actions. The exchange and its script keep the right king and queen in both languages. Compare `screens/natural-replay.png` with `screens/mate-replay.png` and `screens/mate-script.png`. |

### Eye visibility

I looked at the rendered close-ups and then tested the geometry independently. At seven moments per scene I cast a ray from the camera toward the center of each carved eye, checking the first surface on that actor. Four script choices per situation, five situations, two actors and two eyes gave 560 observations. The original head mesh hid 336 eye centers. After the change it hid zero. The other four hits on the retest were shell or gesture geometry. This test detects a consistent obstruction by the actor's own geometry. It does not measure occlusion by other pieces or prove the player notices an expression.

| Situation | Expression visible before, out of 112 | After, out of 112 |
| --- | ---: | ---: |
| Castling | 0 | 112 |
| Chess960 castling | 0 | 111 |
| Mockery | 55 | 111 |
| Rude gesture | 56 | 112 |
| Adjacent pawns | 110 | 110 |

See `faces.json`, `recheck-faces.json`, and the paired frames `screens/eyes-castle.png`, `screens/recheck-eyes-castle.png`, `screens/eyes-mock.png` and `screens/recheck-eyes-mock.png`. The exploratory `offsets.mjs` varied placement only inside its test browser on the earlier build. Its measurements are relative to that build. The final measurements in `recheck-faces.json` use the actual updated game with no experimental change.

## Remaining observations

- **Fast players will miss replies.** In `rapid.json`, after the pawn announced that it had eaten fish, selecting d5 1.52 seconds later cleared the setup. The other pawn's direction to breathe elsewhere survived only in Banter. Answering Ra8+ with Kg7 also cleared the check setup after about 0.43 seconds. The game accepted both inputs. Keep this freedom to move. Consider giving an interrupted pair a discreet replay shortcut by the move, especially on a phone. The current path takes several taps.
- **Small screens can hide other movable pieces.** The sweep exercised all 135 pairs in six profiles, two captions per pair. Among 1,620 caption placements, none escaped the viewport or bubble, mismatched the selected translation, or covered a speaking actor's sampled point. On 320 × 568, 17 captions covered the sampled center of another movable piece, usually e5 after Nf3 e5 Ng1. On 568 × 320 in Bughouse, eight delivery captions covered a7–d7 and b8, although the bubble accepts no pointer input. A temporary caption above the board when there is room, or shortening the header in the smallest Bughouse layout, could improve visibility. The 390 × 844, 667 × 375, 844 × 390 and 1280 × 760 profiles had no such overlap in these positions.
- **A computer capture changes the joke.** In `reply.json`, the bot answered e4 with dxe4 while the first pawn spoke. The capture hid the setup for the close-up. The restored line correctly identified the captured pawn by color and role and the answer followed the black pawn to e4. The reply about breath sounds oddly late when its addressee has disappeared. It was still understandable, and keeping the player moving is worth this occasional cost. The same test followed a king from h8 to g7 during check, and an en passant exchange correctly attributed the captured pawn.
- **Filters and archive worked.** In `filters.json`, disabling Strong language or Cheeky jokes removed the restricted pair and its replay from Banter. Turning off Physical comedy kept previously permitted text and removed the rude performance. Turning off chatter hid all text. Re-enabling the settings recovered the original private take. A clean homecoming survived Undo and Redo, a live English-to-Russian switch, and changing the preview set. From Bughouse board B, Banter replayed the right board A courier.

## Comedy notes

The mate exchange about calculating only as far as the opponent's move earned its pause. A losing king gets a concise way to admit exactly what went wrong. The castling joke about kicking in one's sleep works because the answer depends on the king's movement limit and the camera lets us see two pieces suddenly sharing quarters. The food exchange is more dependent on both pieces still being there. I would prioritize the first two in a demonstration. These are my judgments as one critic, with no live audience study.

I processed the three local Markdown books by chapter and read selected passages on sketch endings, directing, editing, character contrast, dialogue, subtext and revision in detail. Randazzo's treatment of timing and Dikkers's two books informed three questions throughout the playtest. Can I tell who is speaking from what they do? Does the position give the reply a reason to exist? Can I see the reaction before the interface gives away the answer? No book text was saved here.

## Reproduction

Run from the repository root with the existing project dependencies. Each script starts and stops its own local Vite server and browser. A new cohort name preserves the original evidence.

```sh
for study in natural rapid reply filters geometry faces
do
  COHORT=another-run node "work/critic-live/$study.mjs"
done
```

`natural.mjs` uses real player inputs with unforced material, so the exact lines and bot replies vary. `rapid.mjs` and `reply.mjs` use legal seeded setups with a running clock. `geometry.mjs` reuses one legal board per situation and feeds each eligible pair to the real speech UI. It checks settled text, one projected point per actor and one per movable piece. `faces.mjs` uses the court set and stable poses. `filters.mjs` uses menu controls with the game clock paused. `browser.mjs` and `fixtures.mjs` are shared helpers. JSON logs include game-relative times in milliseconds, zero-based row indices and any page or console errors. PNG files are local under the repository's ignored `screens/` folder.

Scope was desktop Chromium at varied viewport sizes. I did not use a physical touchscreen, test live network rooms, judge speaker output on hardware or validate every possible camera orbit.
