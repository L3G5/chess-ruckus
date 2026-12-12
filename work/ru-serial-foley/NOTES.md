# Three appearances, one performer

I revisited all three local books, following the sketch research with a private review of how performers set a pattern, take time to react and surprise an audience on a return visit. `reading.log` indexes the local texts with the scanner used for the previous stage scores. No book passages or samples enter the game.

The pause in *Funny on Purpose* suggested a small space of silence for the pawn to recognize the iron and then remember the stove. My test from *How to Write Funny Characters* is whether the actor wants something enough to change how the prop sounds. The rook who guards the sign has to do all the barking. My test from *How to Write Funny* is whether a noise is funnier for going missing. When a genuine check arrives, the parrot has nothing to say.

## Composer's breakdown

The job is a little different from the two-handers. The actor stands at center, each hand can have a sound and the same actor continues the story after an unknown gap. Keep the actor and a recurring object identifiable between moves. Give each of the three endings its own sound. Stage positions here are fractions of the stereo field around the board pan. All times refer to the accent within the current appearance.

The acting team marked the falling iron at .609, the pecks at .31 then every .102, the first empty dial at .391, the moustache hitting the ground at .733, and the two barks at .482 and .710. The crumbs go down in order. Once the bird is giving directions the taps travel the other way. The cup starts by shaking, then the jaw carries on with the same pulse at a different pitch. The clockwork scale has to register zero before the landing. A prize appears on the stick only after the ice cream has gone.

## Score

`scoreSerial(id, moment, seed, actor, durationMs, voices)` returns a single playable `Score`. The actor supplies the current role and the English cast key used by `personalLine`. The words live in the two caption tracks. Voices are short wordless sounds, including the parrot's call, the rook's imitation and the king's court. The rook performs both barks in character. The parrot stops calling during check, leaving room for the board's own check signal. Turning voices off preserves the exact prop mix. Instruments, cache and rendering are shared with the game.

The cues in `floor.ts` cover pawns, knights and bishops. Those in `royals.ts` cover rooks, queens and kings. A table indexed by the original story keys requires five cues for each story. The final key for kings is `check`, the other roles use `taken`. The integration can skip the middle if the board situation requires it. Each cue uses its own prop and actor, so it can be sought independently.

## Rehearsal and checks

* [Initial levels](levels-first.log) came in about 2 dB higher than the earlier 163 stage mixes. I softened the barks and made the sign move with a little sleeve sound as the actor called into the distance. I adjusted the bird's second beak click and the earlier call in the capture ending. I staggered the three courtiers' footfalls by .031 and added the king's interruption. [Second pass](levels-sync.log).
* The final 0.8 gain multiplier brings median RMS at 2.1 seconds to −42.19 dBFS, within 0.10 dB of the stage reference. In the [level report](levels.log) each set of readings lists the two lowest values, median and two highest. Across 720 serial renders at 1.4, 2.1 and 3 seconds the largest peak was −16.39 dBFS and the largest sample past a clip boundary was −59.38 dBFS. The measurements cover the isolated stereo renderer before the game master. They exclude other simultaneous board cues and browser transport.
* [Six tests pass](test.log). They cover all 64 performers, the distinct prop rhythms of all 90 appearances, the real descent of seven jumps in `serialPose`, missing entries, deterministic replay, gain and clipping. [Compiler log](check.log) includes the switch to Vite's client types for the acting sampler's imported art modules.
* The [25.2 second listening copy](preview.wav) follows Bo, Basil, Fern and Oswald through three separate appearances each. It uses the same actor across an arc with a fresh take seed every time. The stereo preview adds a constant factor of three to the sample amplitude. [Cue times](preview.log).

From the project root, run `node --import tsx --test work/ru-serial-foley/foley.test.ts` for tests, `node --import tsx work/ru-serial-foley/levels.ts` for the level comparison, and `node --import tsx work/ru-serial-foley/preview.ts` for the listening copy. The standalone type check is `node_modules/.bin/tsc --noEmit --strict --isolatedModules --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client --skipLibCheck --allowImportingTsExtensions work/ru-serial-foley/*.ts`.
