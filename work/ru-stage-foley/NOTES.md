# Music stand

## First read

I searched all three local comedy books for the craft behind a playable beat, then read the relevant passages privately. `read.py` regenerates the line references in `reading.log`. These are my decisions for this production.

* *Funny on Purpose* led me to cut the flourish after the landlord's announcement. The clerk turns the same file around. A single sheet can get the whole laugh.
* *How to Write Funny Characters* prompted a test for identity. In a scene with two kings we should know which king has fallen asleep even with the captions hidden. I want one voice at each side of the stage and a tiny noise that passes between them.
* *How to Write Funny* gave me an editing test. If I can hear the joke coming, save the revealing noise for later. No shears in the barbershop. Let the two royal landings do the talking. In the dance the audience should know exactly which beat is missing.

## First rehearsal

I read both scripts alongside the acting curves and props. A line is one unit of stage time. Use the fraction of the current line so the two languages can share a score even as the reading speed changes. Put the crest of each brush, breath or sung vowel on the gesture. Leave space between a physical surprise and the reply. Take compact exclamations from each actor's existing voice part, keeping incidental business like a glass or camera for when it is in the script.

I marked the clock transfer at 2.461, the delayed knock at 3.226, the teaspoon at 2.88, the dropped wardrobe at 3.446 and the unexpected tomato at 4.536. The live pairs trade speakers. Follow the character's position through those exchanges. Small props can remain audible with voices disabled.

## Recording and revision

`index.ts` maps each mark into the caller's millisecond schedule. `sketches.ts` has one part for each story, with a delivery for every line. `exchanges.ts` follows the order of all 135 pairs in the live script. The TypeScript shapes check that every story has its lines and every situation its rows. The stage uses the existing instruments, `personalLine`, seeded `Score` and stereo renderer. The actors speak in brief nonverbal sounds. Dialogue stays in the two caption tracks.

The first rehearsal simulated the proposed 1,250 to 3,100 ms per turn, plus 450 ms on the final line. I compared voice and prop attacks, delayed the market customer's reaction until after the returning tomato's first bounce and gave the full pipe phrase to the rook's hand. I moved several live replies to the second head movement. The bishop's breath, the queen's vowel and the knight's hiccup arrive in advance of their stresses. Compare [first levels](levels-before.log), [revised levels](levels-after.log) and [first tests](first-tests.log).

## Production check

`rehearsal.ts` now reads `sketchSequence` and `liveSequence` directly from the story scheduler. The center run uses the cast roles from the production titles. The other runs rotate the names and interchangeable roles. Commands run from the project root.

* `node --import tsx --test work/ru-stage-foley/foley.test.ts` checks all 163 scripts, 64 two-stress cast signatures, fixed contact marks, voice removal, missing input, stereo rendering and headroom. [Six tests pass](production-tests.log). The 163 prop rhythms are distinct. There are 127 distinct instrument orders when timing is ignored.
* `node --import tsx work/ru-stage-foley/levels.ts` measures the [production mix](production-levels.log) with and without voices at 0.85×, 1×, 1.6× and 2×. Among 1,304 stereo renders the peak was −11.67 dBFS before the game master. At 1× the loudest impact was the wardrobe at −12.37 dBFS. The largest sound still decaying past the end of a clip was the last string in Farewell at −35.75 dBFS at 2×. Each report line gives the two lowest readings, median and two highest.
* `node --import tsx work/ru-stage-foley/preview.ts` rebuilds the [24 kHz stereo listening copy](preview.wav). [Cue times](preview.log) cover the radiator, clock switch, two steps for a photograph, greenhouse and both bars of the waltz. The listening copy adds 6 dB across all excerpts. The runtime synthesizes each score locally.
* `node_modules/.bin/tsc --noEmit --strict --isolatedModules --module ESNext --target ES2022 --moduleResolution Bundler --skipLibCheck --allowImportingTsExtensions --noUnusedLocals --noUnusedParameters work/ru-stage-foley/*.ts` passes. See [compiler checks](typecheck.log).

These measurements use the game's renderer and an in-memory stereo buffer. Browser transport and speaker playback are outside this rehearsal.
