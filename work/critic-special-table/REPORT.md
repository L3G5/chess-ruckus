# Special moves at the table

I played two touch promotion lines, a Chess960 queenside swap and a Bughouse pawn’s three trips between boards. For additional cases I advanced legal openings through the game, then played the special move through the UI.

## Findings at the time of the review

1. **Far-side kings and drops can leave the picture.** At 390 × 844, Black’s king lost 14 of its 44 pixels during Classic castling and 22 in Chess960 #3. A Bughouse knight arriving on g1 showed only its base. I sampled 29 instants per move across nine legal positions, four sets and three layouts in the default wide view. The model crossed the canvas top in 96 of 108 cases. Trying the existing `jumpRoom` in memory kept all 108 inside with at least 1.9 pixels to spare. See [the wider follow-up](../jump-clearance/NOTES.md).

2. **Another take can change the move.** A black pawn kept its test portrait through A 2.exd5, the reserve, B 1…P@e5, replay and sketch. Another take replaced it with a white studio pawn with no portrait or direct way back. A Chess960 #74 queenside swap became kingside. A [test of alternative staging](alternates.mjs) let specials use the existing recording path. Compare could then cycle a8 through knight, queen, rook and bishop with the same portrait, position and paused time. The drop kept the pawn and square on retake and return.

3. **Silent moves lack search results under This game.** The same-game results rely on speech. A spoken `P@c6` surfaced while two silent `exd5` captures did not. The [touch runs](journey.mjs) preceded the studio search fix. Matching notation against accepted turns would retrieve the actual recording independently of chatter. The same pawn’s second visit on B already linked to its first visit, with matching actors and translated lines.

## Fixed and rechecked

- **Touch promotion.** Before the fix all six White taps dismissed the chooser. Five of six Black taps at the c1 bishop’s head promoted to rook immediately. All 21 checks now keep the chooser open on the prior ply. I completed bxa8=N and bxc1=B by touch. Original event logs are in `screens/pre-fix/`.
- **Search and posters.** Studio searches now find underpromotions, drops and Chess960 castles in both languages. All [444 exact dialogue searches](library.mjs) across three script sets reached the intended reading. All four [promotion posters](posters.mjs) show the new figure. Reduced motion also shows it on a capture-promotion replay.
- Classic castling in both directions, Chess960 swaps #3 and #74, stationary king #96 and stationary rook #291 kept their legal endpoints. En passant showed the victim on the adjacent square. All four promotions produced distinct [audio cues and nonzero buffers](audio.mjs).

## Recheck

I used Chromium on loopback. Portraits were synthetic labels. I measured Web Audio playback in emulation without physical speakers or a phone.

The [recording tests](../bughouse-trail/NOTES.md) and [search tests](../game-notation/NOTES.md) cover the fixes. Run the checks below from the project root to collect fresh measurements. The scripts save their snapshots locally.

```sh
for run in tables touch black black-right journey library posters audio; do
  node work/critic-special-table/"$run".mjs
done
node work/critic-special-table/headroom.mjs --source
node work/critic-special-table/alternates.mjs
node work/critic-special-table/check.mjs
```
