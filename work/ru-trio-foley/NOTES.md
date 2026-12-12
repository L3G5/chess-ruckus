# Three on stage

After revisiting the three local books I read the twelve scripts and followed each actor's part through the blocking. `reading.log` records a full text scan with the stage score's reader. The books stay private.

* *Funny on Purpose* led me to treat the other actors as listeners. Once the knight hears about the second board, the chase stops for the entire negotiation. He finally volunteers for the landing.
* *How to Write Funny Characters* made me try the graduation scene from the teacher's side. The upright queen has been teaching a royal greeting. She and the audience should hear the horse in the pawn first.
* *How to Write Funny* suggested establishing a pattern with one change that can be heard. The two knights match each other twice. The final answer comes with two ice cream dishes. In the shuttle scene the sound to listen for is the missing fourth landing.

## First call

The acting and props teams supplied marks in units of one line, with the first line at zero. The handoff in Portrait is especially delicate. The camera flashes at 4.224, the king leaves the ground at 4.225. The flash must be a single click on the spoken chess call. The crown in Big News reaches the ground at 1.09 and again at 1.282. The luggage in the train compartment bounces twice. Give the room a couple of wheel clacks and leave it alone.

Actor tracks use the actual X offset returned by the pose sampler plus the three stage marks. Fixed props can sit anywhere in the same coordinate system. This follows the king behind the pawn and the castle crossing behind the king. Each human reading shares its blocking with the other language. All placements use the incoming start and duration of each line.

## Recording

`scoreTrio` accepts a script ID, take seed, line schedule, three actors in stage order, total duration in milliseconds and an optional voice switch. It returns a single `Score` using the existing cached instruments. The short wordless stresses come from each actor's `personalLine`. Russian and English dialogue stays in the captions. The pitch of the voice and the duration of its sample stay independent of caption timing.

In `parts.ts`, an unmarked cue follows the speaker. A, B and C identify a specific moving actor. A number fixes a prop to its stage coordinate. A cue at 2.25 lands one quarter of the way into line 2. Soft samples are advanced so their accent hits the mark. The score asks `trioOffset` for each actor's position at that moment. The game can still pan the entire clip.

The first pass used the specified reading formula, with 340 extra milliseconds on the final line. First mix (`first-mix.log`) showed the single camera click standing out and the short hide-and-seek calls running louder than the other dialogue. I reduced those accents and moved the tiptoeing rook's word a little away from its shush. In the overlap check (`overlap.log`) the only overlapping voice samples at ordinary speed were the three layers of each deliberately composite cough. A further gain trim of 0.92 brought the trio median RMS within 0.02 dB of the 28 two-actor sketches.

## Results

* Six trio tests (`tests.log`) cover all 70 turns, moving speakers, key prop marks, the physical descent of eight jumps, the knights' imitation, silent catches, incomplete schedules, voice removal, changes of speed and extra pauses. All 18 tests (`combined-tests.log`) pass when run together with the earlier stage and serial scores.
* Mix report (`levels.log`) uses the existing stereo renderer independently of browser transport. The 96 trio renders cover 0.75×, 1×, 1.5× and 2× including a separate stress test with up to 575 ms of extra pause per line. The peak before the game master was −14.51 dBFS. The loudest sound left at the end of any clip was −53.34 dBFS. These are tests of the supplied schedule formula and deliberate retimings. Final library scheduling and physical speakers were outside this check.
* The listening copy (`preview.wav`) runs for 27 seconds and includes eight excerpts. Cue times (`preview.log`) identify each one. It applies a constant factor of three to the sample amplitude and uses a short fade at the cuts. No recorded audio file is needed for the game.

Run from the project root with `node --import tsx --test work/ru-trio-foley/foley.test.ts`, `node --import tsx work/ru-trio-foley/levels.ts` and `node --import tsx work/ru-trio-foley/preview.ts`. The standalone type check (`check.log`) uses `node_modules/.bin/tsc --noEmit --strict --isolatedModules --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client --skipLibCheck --allowImportingTsExtensions work/ru-trio-foley/*.ts`.
