# Library and game review

These local Chromium probes used software WebGL rendering and emulated touch. The screenshots are private testing output in this directory’s ignored `screens/` folder. The scripts do not change any remote site.

Run `node work/critic-rivals/review.mjs`, `node work/critic-rivals/extras.mjs` or `node work/critic-rivals/castling.mjs` from the repository root. Each boots a local development server on port 53187 and closes it afterwards. The earlier probe, study, check and motion scripts use the standalone server in `local.mjs`.

## What changed

- At 320×568 the original two-column list had 56 text collisions across 224 entries. Wrapped titles and role descriptions now determine the row height. The subsequent pass found no collisions at widths 320, 360, 380, 390, 430 or 480. A second pass caught oversized landscape list rows and the play button on top of the actors. Both were corrected.
- Repeating **/** during a search no longer expands a two-clip queue to the entire library. Character names now outrank incidental substrings. When a cast change invalidates a playlist, the queue stops. The main browser suite covers the case where the Medieval search for “moat” loses all its results in the 21st-century cast.
- The library accepts castling queries including O-O and O-O-O, as well as role combinations such as RxQ. We changed the en passant lens because one pawn obscured the other at the moment of contact.
- All four combinations of slow motion and auto-zoom worked on a live rook capture at a custom zoom of 1.12. The slow setting took about 2.45 seconds. With it off, the shot took about 1.37 to 1.65 seconds. The prior view returned exactly.
- Short image sequences distinguished the capture gags. The Rivals category offers conversations between named characters. Speakers have individual delivery gestures, and listeners with the same role can share reactions.
