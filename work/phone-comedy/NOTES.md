# A better seat on a small screen

A playtester observed a game against the computer at 390 × 844. After 6.Qa4 a pawn pulled out a drum. After 8.e4 two pawns played with a roly-poly. On the full board the hands were just a few pixels across. The computer waited for the pranks to finish and the status still read «Думает…».

[Two moments from that same game](../../docs/phone.jpg) use the same moves, same rolls and same characters. At startup with full motion on a portrait screen up to 600 CSS pixels wide, **Close-ups on antics** starts on. You can switch it off, rotate the board or select a piece. A silent act still lasts 2.3 seconds, with 3.6 seconds reserved for two accepted lines. You can skip a second act while the camera is following it or a computer reply is pending. The board keeps the recorded take. Nothing is moved or delivered twice.

The last reply to a capture has about another second on screen after the camera pulls back. It used to change size and jump across the board. Holding the lower caption in place also covered the checked king after 12…Qxe4+. On portrait phones we now use the gap between the opponent's score and the board. The caption stays in place until someone selects a piece, changes the camera during the move, plays another move or the line ends.

A second experiment at 360 × 740 found only 30 visible pixels in the list of three-part sketches. The list can now shrink under the film. After searching for ice cream, choosing a scene and closing search, Chromium showed four complete cards in 108 pixels, with the chosen scene in view. WebKit showed two in 95 pixels. During a change to 320 × 568, WebKit measured the board twice, at 278 and 269 CSS pixels high. Updating the drawing buffer in the next frame fixed the resize warning.

## Reproducing the checks

[The original 28 moves](../critic-experience/baseline.mjs) include the exact random scenes. The tests use a controlled animation clock and real rendering. The browser helpers also support Firefox and WebKit.

```sh
node work/phone-comedy/check.mjs
node work/phone-comedy/shelf.mjs
node work/phone-comedy/proof.mjs
```

The first check includes both Nxc4 replies, the subsequent checking capture, the two silent reactions, a speaking pair, a reply with the camera off, a manual selection, the move list scrolled to the end at three sizes and the reduced motion preference. The second runs in English and Russian with portrait viewports from 320 × 568 to 412 × 915. Pass `dist`, `file` or `pages` to the shelf check to use a production build.
