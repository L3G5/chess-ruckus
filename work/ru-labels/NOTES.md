# A name, a print and a camera move

## Names

A short answer made the caption narrow enough to break «Портвейн» just before the last letter. The width of the speaker label was a percentage of the caption itself. It now has room for eight em regardless of the length of the punchline. A name can still wrap between words.

`node work/ru-labels/names.mjs` checks all 64 roles on both boards in four sets, two languages, four line lengths and five viewport sizes. Before the change, Chromium broke a word on 765 of 10,240 samples. After the change, Chromium, Firefox and WebKit each reported zero split words and zero horizontal overflows. The 568 × 320 layout leaves the least space for dialogue.

## Prints

A pawn promoted on the first frame of a new role could briefly get an empty photo. Transfer the existing cameo to the new head and refit the mount for the role. No second image decode, network call or shared photo cache is needed. `print.test.ts` follows the same print across promotion and undo and verifies that its texture is released exactly once. The live [promotion probe](../ru-short-speech/review.mjs) checks for the same print before the first frame after the change of costume.

## Corner framing

During the pan, the camera could turn faster than it reached the destination. For an action near a corner of the board the camera now reaches for that square earlier. A capture on promotion gets a little extra headroom. A rook falling on the last rank starts folding just before the new piece appears, which keeps its hat inside the wide frame too.

```sh
FULL=1 node work/ru-labels/promote.mjs zoom
FULL=1 MODE=wide node work/ru-labels/promote.mjs wide
```

The first pass saw some geometry cross the frame on 330 of 1,152 close-ups. The final pass sampled 64 points on each legal move in each view. No measured corner fell outside. The closest frame margin was 2.1% in close-up and 0.5% in the wide view. Cases cover four sets, four corners, four promotions, two sides of the board, ordinary or slow captures and every piece that can be captured on the back rank. The quiet moves have a single pace. Measurements use the normal board angle, synthetic prints and a 390-pixel square canvas. This test samples the vertices of the actors and props. It cannot catch clipping between samples or predict a manually zoomed view.
