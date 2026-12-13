# Russian phone play against the computer

## The first change I would make

Add a shortcut to the preceding dialogue inside the computer’s replay. Keep the move number on the board linked to the move it names.

After 1.Na3 Nc6, the white knight is still asking to look over the edge. The play button already says 1…Nc6. It opens the black knight’s silent routine. The route back to the joke takes three taps, first 1…Nc6, then the small left arrow marked Na3, then «Смотреть диалог». Both languages had this behavior. The replay pauses the game correctly and closing it returns to the king’s answer.

A button labeled «1. Na3 · На краешке» in the 1…Nc6 replay would make the exchange discoverable and save one tap. Use the existing space that sometimes offers a preceding story. Show it only for a recorded exchange that the player can view. This leaves room for the board, Skip, and the actual last move. On the 320-pixel screen, the last move label alone was 57 × 13 CSS pixels before its expanded hit area.

The original route is visible in `screens/390-ru-RU-early-{cpu,last,prev,exchange,return}.png`. The English frames start with `360-en-US-early-`.

## A reply returned twice after its speaker left

The unmodified game produced this score with touch input in Russian.

```text
1. e4 e6 2. Nf3 Ne7 3. d4 g6 4. Nc3 Nbc6 5. Bc4 d5
6. exd5 exd5 7. Nxd5 Nxd5 8. Bxd5 Qxd5
```

Six consecutive captures on d5 received six distinct routines. The black knight’s reply during «Ложкари» on 7…Nxd5 appeared again after 8.Bxd5 had taken it off the board. It vanished during the queen’s close-up and reappeared a second time after 8…Qxd5. The caption was correctly credited to the knight, but by then I was watching the queen and expecting her own punchline.

The independent check in `spoons.mjs` reproduced the second flash for 250 ms. It restores the legal prefix, fixes the two black recaptures and the scene draws, then taps c4 and d5. The original reply has already been visible during the knight capture. I would drop the remnant by the second intervening capture and preserve the full exchange in the move record. See `screens/live.json`, `screens/spoons.json` and `screens/spoons-finish.png`.

## The speech balloon should let touches through

I held the king’s answer on screen and checked its bounds against projected square centers. The board was in its default orientation at normal zoom.

| Viewport | Square centers beneath the answer before selection |
| --- | --- |
| 390 × 844, 360 × 740, 412 × 915 | None |
| 375 × 667, 844 × 390 | b3 through h3 |
| 320 × 568 | b3 through h3 and b4 through h4 |
| 1280 × 720 | d3, e3, f3 |

Select any active white piece and the balloon shifts clear of the legal target centers. This held for all seven sizes at default zoom and after one or two zoom steps. The edge of a legal square can still lie under the caption.

On the 320 × 568 screen, select g1 and tap (210, 278). That touch is four CSS pixels inside the lower edge of the caption and fourteen above the f3 center. It plays 2.Nf3. A full-size clickable balloon would intercept a valid move. See `screens/overlap-g1.png` and `screens/overlap-f3.png`. The probe holds a real delivery open for the measurements and fixes the legal reply to 1…Nc6.

## How play felt

| Play | 390 × 844 RU | 360 × 740 RU | 360 × 740 EN |
| --- | ---: | ---: | ---: |
| 1.Na3 Nc6 until playable | 3.22 s | 3.35 s | 3.18 s |
| 10.Nxb5 cxb5 until playable | 6.95 s | 6.88 s | 6.93 s |
| 36.Re8# until result | 5.93 s | 5.93 s | 6.05 s |

These are elapsed game times rounded from frame samples. Replay pauses do not advance the game clock. The tests emulated touch input in Chromium and did not measure physical phone performance or audio.

The board is legible primarily through silhouettes, highlights, and the selected piece display. I could distinguish the two crowns and see the legal red capture ring against the last move highlight. The tiny, sideways rank digits on the rim were too faint for me to rely on at phone size. The selected portrait and square beside it were easier to use.

The knight’s approach with its red scarf and the pawn’s landing signals made the soft-landing joke readable. The black pawn answering with an enormous red hand was a clean change of gag. Those close-ups worked better on a small screen than the much smaller props of a normal opening move. The carved pieces hold still between turns, which helps separate the comedy from the position.

Keep the current capture shots. «Дальше» appeared about half a second into each one. The place to trim, if needed, is the pause between them. The same 1.05 s wait followed the white capture in all three runs. The board was already back and the reply caption had disappeared for the last 0.48–0.58 s of that wait. This observation is specific to a timed capture with both voices already heard.

The rook mate showed its red check marker and both lines, which were repeated in the result. The optional finale worked better for me than the distant board gestures. Shrinking the throne into an object a rook can carry gave the displaced king a specific problem. I would keep it optional.

## Reproduction

From the project root, run any of the following. Each check starts local Vite with file watching and hot reloading disabled. PNGs, logs, and frame data stay under the ignored `screens/` directory here.

```sh
node work/critic-home-match/quick.mjs
node work/critic-home-match/live.mjs
node work/critic-home-match/match.mjs
node work/critic-home-match/match.mjs 360 ru-RU
node work/critic-home-match/match.mjs 360 en-US
node work/critic-home-match/overlap.mjs
node work/critic-home-match/spoons.mjs
```

The first two use the fresh opening, touch controls and the default medium CPU. The three match checks keep the normal CPU and fix the player’s routine draw. They replay legal moves to prepare the middlegame and load a constructed legal rook ending. The CPU chooses its moves and gags independently, so the frames and exact times can vary. The overlap check isolates the original pair of moves.

## After the changes

The button below [the reply](../../docs/just-heard.jpg) now opens the previous recorded performance on this board. The shortcut uses the same title and filters as the conversation in Moves. It disappeared when the director proposed a line but nobody heard it and when the audience switched speech off. No new board hit area appeared. Chromium, Firefox and WebKit all played the two knight moves, switched languages, followed the shortcut and returned to the black knight on 390 × 844 and 320 × 568 screens.

To make the recapture repeatable on a loaded computer, the immediate test stops the game clock between the black knight landing and the two taps. Before the change, the knight's answer came back on both the bishop's and the queen's turns. Afterward, it appeared only on 7…Nxd5. The second test lets it finish before anyone moves. Both runs opened 7…Nxd5 from the queen's replay and recovered the two original lines.

A 390 × 844 retest of 10.Nxb5 cxb5 left the remark on screen until the bot's reply. The interval after landing dropped from 1.05 s to 0.53 s on that run. The motion and reading lengths are unchanged. Total time varies with the bot's choice of routine.

```sh
node work/critic-home-match/shortcut.mjs
node work/critic-home-match/shortcut.mjs 320
node work/critic-home-match/proof.mjs
node work/critic-home-match/spoons.mjs
node work/critic-home-match/spoons.mjs slow
```
