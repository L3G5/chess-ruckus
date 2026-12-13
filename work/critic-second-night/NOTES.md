# Second night at the board

I would play again for the knight who keeps trying to jump rope. It took three trips to f3 and a detour through the pancake scene to get his last line. When I went looking for the joke, the first replay button gave me the computer’s bishop.

## What I played

I loaded the local working tree at 12:39 UTC on 13 December 2026, shortly after the 12:35 ledger entry. These observations describe that session. Other changes were underway. The team began addressing selection portraits and early drags during this review. I have not retested those changes.

I played White against the default Medium opponent in two fresh Chromium 148 contexts. Both used Classic, Ebony, normal chatter, full motion and default camera settings. The desktop used mouse clicks and drags. The phone used touch emulation. I chose moves on the board without a fixture. The browser used loopback Vite with HMR and watching off. A DOM observer recorded changes to speech, turn and replay labels. These timings describe one browser run, with software rendering and some screenshot overhead. They are not a phone performance benchmark. The bot, routines and lines may change on another run.

| Screen | Moves |
| --- | --- |
| English 1440 × 900 | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Nf3 Bg4 5.Bb5+ Nd7 6.Bxd7+ Bxd7 7.O-O Qb6 8.Nc3 Nf6 9.Bg5 Qxb2 |
| Russian 390 × 844 | 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Qe2 Qe7 6.d3 Nf6 7.Qxe7+ Bxe7 8.Ng5 h6 9.Nf3 Bd7 |

The desktop opening already has range. A pawn carries luggage, another dances, and a knight passes his hiccups on to a bishop. The first clear laugh in Russian came on 7.Qxe7+, when the black queen had to ask herself whether she was alone. I would protect that exchange. I would make the following changes in order.

## 1. Keep the player’s last move reachable through the computer’s reply

The final line of «В резиночки» appeared 1,063 ms after I played 9.Nf3. Only 1,061 ms later the replay button switched to 9…Bd7. The knight kept talking for another 1,546 ms. At my next turn I tapped Replay, saw the bishop and pressed the left arrow. I got another bishop from the studio. Moves did have my three Nf3s at 2, 4 and 9, each with the same plain label. The ski replay’s «Смотреть историю» button finally gave me the whole joke.

Give recorded games their own previous and next move controls. Keep a direct path to the last exchange while its speaker is still on screen. In Moves, put a short story title and step number beside the relevant turns, like the existing capture titles. The same three destinations should work from either language.

Local screenshots in `screens/` include `ru-Nf3c-3.png`, `ru-after9.png`, `ru-v.png`, `ru-prev.png`, `ru-9moves.png`, `ru-9nf3-replay.png` and `ru-elastic-3-payoff.png`.

## 2. Make the turn signal agree with touch input

While the computer's e-pawn was in the air on 1…e5, «Вы» already had the bright gold ring. I dragged g1 to f3. The knight stayed home and the board swung around and tilted. Reset view worked, then the same drag played 2.Nf3. I also turned the board by starting a drag from my knight on c3 while the computer was thinking after 8.Nc3 on desktop.

Light the human portrait once input is available. An early drag starting on a human piece should leave the view intact. Keep orbiting from empty space and the explicit camera controls. The issue matters most during exchanges. From committing 3.exd5 to the next turn took 5.21 seconds on desktop, 6.Bxd7+ took 7.24, and 7.Qxe7+ took 7.08 on the phone with no screenshots during that sequence. A convenient way to finish just the current animation would help when I already know my reply.

See `ru-early-drag-start.png`, `ru-early-drag-end.png`, `ru-reset.png`, `ru-nf3.png` and `early-drag.png`.

## 3. Give a returning joke one clear prop

At 9.Nf3 on the phone the large red and blue skis are unmistakable. A tiny pink loop then appears under the knight as he talks about raising the rope to neck height. While I look for that rope, the black bishop begins its own routine. At 4.Nf3 the opponent’s capture interrupted the second line. An earlier setup and its callback five full moves later deserve a visual connection.

For a spoken returning story, carry the recurring prop through the move or use a simpler jump before the story. Give the loop a bolder shape beside the actor. A useful test would be whether a player watching 9.Nf3 muted and without captions remembers the rope. Preserve the conspicuous skis for another move. I would avoid extending the default wait for the computer.

See `ru-Nf3b-1.png` through `ru-Nf3b-3.png`, `ru-Nf3c-0.png` through `ru-Nf3c-3.png` and the gallery view in `ru-elastic-3-payoff.png`.

## 4. Show the selected piece’s face where the name appears

After 2…Nf6 I used the built-in `public/art/players.webp` as a local test photo, cropped the king and applied it to the g1 knight. His face was about 15 pixels wide on f3. Selecting him changed the player label to «Брио · Конь · f3», while the much larger portrait still showed a helmet. The close-up on 3.Nxe5 showed the chosen face correctly.

Use the selected actor’s photo or cast portrait beside their name. Keep the side marker and restore the player on deselection. This would also make more of the game’s very different character sets visible during normal play.

See `ru-real-crop.png`, `ru-cast-result2.png`, `ru-photo-selected.png` and `ru-photo-cap1.png`.

## 5. Tell me what the star will keep

I starred the silent 3.Nxe5 replay with a photo. The confirmation said «Сохранено в этом браузере». Reopening the favorite immediately added two lines. After reloading the page the same favorite had the new dialogue and the stock face. The photo correctly stayed in the original page. In the completed three-part rope story the eye and star were disabled. Touch gave me no way to read their “Private preview” titles. «Ещё дубль» on the earlier two-part preview had given me another knight and a new ending.

Tell the player when a saved version uses fresh lines or omits a photo. For a completed story with public lines, offer the studio version with the same ending. Keep the private preview separate and explain the disabled controls on touch. Preserve the existing handling of personal images.

See `ru-real-star.png`, `ru-favorite-play-end.png`, `ru-reload-fave-end.png`, `ru-elastic-star.png`, `ru-elastic-alt.png` and `ru-elastic-3-end.png`.

Screenshots and the two event traces in `drafts/en-game.json` and `drafts/ru-game.json` stay local. This pass focused on actual singleplayer games and replays. It did not assess multiplayer, Chess960, Bughouse, physical devices or audio quality.
