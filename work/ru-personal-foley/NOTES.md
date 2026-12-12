# Sound direction for personal stories

## Reading notes

- *Funny on Purpose*, chapters 5, 9 and 15. The most ordinary physical noise can reveal the absurd part of a scene if you bring that one noise into focus. Let the action set the pulse. A break in that pulse is an edit with comic force. Leave room after the reveal.
- *How to Write Funny Characters*, chapters 5–6 and the dialogue advice. Give each person a way of handling things that shows temperament. A careful little adjustment and a decisive shove are as distinguishable as two vocabularies. A partner can answer in a different register or with a different amount of effort.
- *How to Write Funny*, chapters 4, 6 and 7. A return after a stretch of unrelated material works best when the familiar thing has changed in some way. Keep the earlier sound identifiable and vary what happens to it. Resist a stock flourish that announces the joke.

## Playback and direction

The [court](court.ts), [medieval](medieval.ts) and [modern](modern.ts) scores follow the Russian text, the physical directions in each BEATS file and the final dialogue revisions. Each of the 192 stories has a different sequence of physical sounds. In all there are 1,012 prop cues, 576 short wordless accents for the actors and 33 extra vocal sounds such as a cough, hiccup, audience or chord. No dialogue is read aloud. Each actor draws from the game's own named voice, including a pawn after promotion. A shift of up to 1.5% of the line keeps the vocal stress alive. The seed fixes take, gain and pitch. Sung harmonies, plucks and electronic tones keep their intervals.

Every sheet begins with three delivery directions. Each following cue gives the line and fraction, sound, pitch, optional position and optional level relative to the instrument. The lead plays from −0.32, the partner from +0.32 and the returning solo from the center. Marks such as 1.36 and 2.52 are the moment of emphasis in the reply and the return. Sounds with a soft attack begin early so the peak lands on the gesture. The sign of the pan can be reversed by the board.

Call `scorePersonal(name, era, seed, beats, cast, totalMs, voices)` with all three beats and the first seed, including for an incomplete replay. Use `excerpt` to isolate the exchange or return. Supply the actual cast in lead and answering order. Festival shares the court book. Passing false removes the vocal layer and leaves the physical takes unchanged. Each of the 576 individual lines still has at least one physical cue. Tests use 1,700 ms per line before the library speed adjustment, shorter than the current board durations. Recheck the tail if a future preview exceeds 1.5× or if the instrument lengths change.

## Listening reel

preview.wav (`preview.wav`) is a 24 kHz stereo audition at three times the game gain. It has a true peak of −8.9 dBFS. Groups of three exchanges play before each set of three callbacks. preview.log (`preview.log`) lists all start times. The second pass begins at 72.880 s with voices off. These are cues to listen for, based on the score and digital measurements. A physical speaker check remains useful for the quietest sounds.

- At 0.000 s Nell's pen repeats the same stroke three times. At 16.230 s the caps come off in quick succession, a different size every time.
- At 5.330 s Basil sings a single A. At 19.100 s the family files by, with the children a full octave above.
- At 10.900 s four forks come from the right and three from the left. At 21.930 s Gus gets the seventh fork back, all by itself.
- At 24.800 s Art counts four hooves. At 40.310 s the last two have gone missing. At 43.140 s Lena's scanner has lost an octave. At 45.970 s Bolts only needs a sleeve and a nod.
- At 48.680 s Hector's second hiccup precedes a market collapse. At 64.630 s leave room for the hiccup that never comes.
- At 54.130 s Dolly looks for a hoop on each side. At 67.340 s the two notes meet in the middle. At 70.090 s Velvet loses a soprano as a singer's voice breaks.

Keep play volume below the contact sound of the moving piece. The faintest preview details worth checking on a phone are Sal's two screens, Fay's shutter and the reply from a distant ear. The short cadences are designed to sit between chess sounds.

## Verification

- [Seven tests](foley.test.ts) cover all parts, both speech settings, all 15 possible first-board or second-board allies within each company, promotion, delayed playback, timing, stereo reversal, specific musical and action cues and isolated renders.
- Stress run (`stress.log`) of 36,864 scores at 1.5×, with 64 seeds, changing partners and promotions. Minimum onset clearance was 51.85 ms. The last direct sample ended 110.67 ms or more before the end of its own line. Outside intentional choral and crowd sounds the shortest gap between vocal cues was 23.56 ms.
- Mix pass (`full.log`) of 41,472 stereo renders at six seeds, three pan positions, normal and fastest short timings and the actual board timings. Neither the reply nor the solo left any signal beyond its cut. Peak was −12.65 dBFS. Median RMS on the board was −43.93 dBFS with voices, −50.40 dBFS in mime. The first mix left a cough too close to a response, so there is now a distinct breath between them.
- [Browser rehearsal](browser.mjs) through the actual board and library integration with a native 48 kHz offline Web Audio context. Chromium 148 (`chromium.log`), Firefox 146 (`firefox.log`) and WebKit 26 (`webkit.log`) each passed 1,536 checks. The recorded pair, direct seek to the return, independent line playback, silent end seek and mute all finished with zero tail. Firefox and WebKit used a matching local Playwright driver, with the local Linux WebKit launcher supplying its shared libraries.
- Strict TypeScript passed. The combined run (`all.log`) of the personal stories, court script and existing game, stage and club sound tests passed 31 tests.

Run from the project root. [Browser settings](../qa/browser.mjs) allow a system executable and matching driver. The preview script also accepts `--full` for all 192 stories.

```sh
node --import tsx --test work/ru-personal-foley/foley.test.ts
node_modules/.bin/tsc --project work/ru-personal-foley/tsconfig.json
node --import tsx work/ru-personal-foley/stress.ts
node --import tsx work/ru-personal-foley/levels.ts --full
node work/ru-personal-foley/browser.mjs
node --import tsx work/ru-personal-foley/preview.ts | ffmpeg -hide_banner -loglevel error -y -f s16le -ar 24000 -ac 2 -i - work/ru-personal-foley/preview.wav
```
