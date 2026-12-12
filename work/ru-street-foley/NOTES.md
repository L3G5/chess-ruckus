# Fourteen duets in the yard

The [first draft](takes.md) records the readings from all three supplied comedy books and the premise of each sound joke. The [scores](parts.ts) follow the action clock in [BEATS.md](../ru-street/BEATS.md). The props and acting teams confirmed the timings and materials.

In the staring contest a gust crosses the stage from the second pawn to the first. Each of the three blinks makes a lower wooden click. In the washing-up exchange the other pawn counts with a cup, a saucer and finally a great low clang. In the marching scene, each delicate step gets a huge drum accompaniment. When the drum swallows its player, the last reading adds two tiny knocks from inside.

## Playing a scene

Call `scoreStreet(id, seed, ms, cast, voices, row)` from [index.ts](index.ts). The two cast members each have a name and role. Put the prankster first, then the partner, even when the partner speaks first. An omitted row defaults to the unsigned seed modulo three. Pass an explicit row to keep an existing cast and seed while changing the dialogue. The midpoint separates the two turns.

Each caption draws a wordless accent from the actor's existing voice part. Even a promoted pawn keeps a familiar opening. The Russian punctuation gives the same stress to both languages. The props carry each gag with banter disabled. Turning off voices removes every vocal sample while preserving all other takes, stereo positions and pitches. No downloads, recordings or new runtime dependencies are needed.

The game can render a fresh score with its existing Foley player. Library preview consumes the score as it seeks. Create another one on replay. The 3,600 ms close-up and 2,300 ms board versions use the same contact fractions. Soft samples start a little before those marks so the audible stress lands with the gesture. The actors ease back to rest in silence.

## Rehearsal

I kept the earlier takes in `initial.index`, `initial.parts` and `second.parts`. The first pass let the queen sing across the caption change in fast playback. I moved the reply in the puppet and spinning scenes. I separated the shell, skin and heel attacks on the drum after checking its peaks. The 50 ms energy windows then showed that the second mark on the skating paddle got lost. It now rings with a little flourish. I also softened the queen's final yawn.

* All nine tests in [foley.test.ts](foley.test.ts) passed. The combined run with the yard scripts, acting and earlier sound suites passed 47 tests. Strict standalone TypeScript passed.
* [stress.ts](stress.ts) checked 256 seeds, three dialogue readings, ordinary and promoted queens, and five durations. The 53,760 scores contained 115,200 vocal accents. At 1,633 ms the shortest margin to a turn boundary or adjacent voice was 13.53 ms.
* [levels.ts](levels.ts) rendered 6,048 stereo clips over eight durations from 1,633 to 14,400 ms. With both banter settings and three pan positions, the highest peak was −10.82 dBFS before the master. The largest tail at the end of the clock was −48.03 dBFS. Compared with the six earlier paired gags, median RMS was 1.08 dB lower for voiced close-ups and 0.48 dB higher for the 2,300 ms board pantomimes.
* [browser.mjs](browser.mjs) made 58 native renders per browser in Chromium 148, Firefox 146 and WebKit 26.0 on Linux. Those checks used the game's Web Audio mixer at 48 kHz for playback at 0.25×, 0.5×, 1× and 1.5×, including seeks. Six simultaneous copies of the drum scene peaked at 0.7413 or below after the master. Mute gave silence. The harness accepts `FOLEY_DRIVER` and `FOLEY_BROWSER` to pair installed browser builds and Playwright versions.
* [preview.ts](preview.ts) creates an ignored local stereo reel with 14 voiced scenes followed at 53.20 seconds by the same 14 without voices. The 88.20-second reel uses a constant 2.5× gain for listening. Its true peak measured −4.7 dBFS with FFmpeg. [balance.py](balance.py) reports the energy in each half of the sketch with this extra gain removed. These are signal measurements. Listening on physical speakers and full game integration are separate checks.

Run from the repository root.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-street*/*.test.ts work/{foley,ru-foley,ru-stage-foley,ru-finale-foley}/*.test.ts
node_modules/.bin/tsc --noEmit --strict --isolatedModules --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client --skipLibCheck --allowImportingTsExtensions work/ru-street-foley/*.ts
node --import tsx work/ru-street-foley/stress.ts
node --import tsx work/ru-street-foley/levels.ts --full
node work/ru-street-foley/browser.mjs chromium
node --import tsx work/ru-street-foley/preview.ts > work/ru-street-foley/preview.log
python3 work/ru-street-foley/balance.py
```
