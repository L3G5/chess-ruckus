# Foley notebook

I read the supplied books and the cast and staging scripts before scoring the pieces.

- *How to Write Funny Characters* on recognizable behavior, status, the bureaucrat and the ceremonial drunk. A gag has to survive a few dozen turns. The horse cares more about getting the toast right than the landing. The inspector measures twice, even in midair.
- *How to Write Funny* on subtext, character and misplaced attention. A piece's job is to protect the king. The little noises reveal what each one is really doing at work. The pawn squares up with a bark and mutters the rest under its breath. A bishop's whisper travels beautifully.
- *Funny on Purpose* on sketch construction, listening in character, editing and sound for animation. Let a held look take up time. The pawn's glove cuts through empty air, then we wait. No sound of a hit. The next board contact belongs to the dodger.

## Direction

Wood against felt sets the scale of the table. A different size and rhythm for each base, with little sounds from the actor or the props in the gaps. Sound is punctuation for the speech bubbles. Nobody reads the text. The entire cast is wordless and safe to use with language off.

## Performers and timing

| Piece | Small behavior | One exchange |
| --- | --- | --- |
| Pawn | Light, quick steps. A sharp syllable trails into a correction. | Knocks on a rook twice before checking who is home. |
| Knight | Two uneven hoof contacts. Clinks on the toast. Hiccups on the bob. | Two glasses ring a little apart when the hussars meet. |
| Bishop | A breath and two bands of whispered noise. | Two clerics pass a secret along in stereo. |
| Rook | Low grunt, double measure and a weighty base. | A slip of paper and a heavy stamp end the pawn's shift. |
| Queen | A plucked string and a sung vowel with late vibrato. | One soprano cuts in above the other. |
| King | A grand, low hum breaks into a high squeak. | The autograph request ends with two little pen strokes. |

The sound score follows the choreography's variant number, meeting, promotion and drop times. Castling gives the rook and king separate landings. A shuffle travels across the rank. A parcel passes through the air, crumples in the catcher's arms and gets signed for. A draw ends in two equal knocks.

## Playback

Import `Foley` from `./index`. Use one instance for both boards. Call `configure(options.sound, options.volume, options)` on settings changes. The third argument is optional. It keeps fast gestures aligned with the stage and silences incidental voices on moves when antics are off. Explicit dialogue is separate. Call `unlock()` inside a player gesture and again after enabling sound to recover a suspended device.

Use `move(spec, durationMs, pan)` once at the start of a move. Pan ranges from −1 to 1. Use `cue(kind, role, pan)` once per reaction, including both partners in a stunt, or once for a crowd. A single `slap` scores the dodge and either `mock` or `rude` scores the caught look. The dialogue accent waits out these stunts by skipping overlapping calls. `place` is for placing an object outside the normal move sequence. Call `stop()` for position jumps and `dispose()` on teardown.

All audio comes from code. The instruments combine decaying modes, filtered noise, and a pitched breath source passing through two sets of vowel resonances. The mixer reuses up to two takes of each instrument and varies pitch, gain and staging. Move seeds support replay. Independent cues draw a fresh seed. A single stereo Web Audio buffer plays the entire action including the early room reflections. There is no frame timer, speech service or audio download. A soft peak limit covers simultaneous actions. Six clips may play at once.

## Listening pass and verification

The first mix sounded too pitched on landings and the slide competed with the feet. I added irregular, short surface noise to the impact, shortened upper resonances and reduced the ordinary slide. The queen eases into her high note. Normal and fast gestures now place the loudest part of the glove sound at the crossing.

- `node --import tsx work/foley/foley.test.ts` runs the five checks locally or as part of the project's test suite. The full-volume sweep covered 834 stereo clips across three seeds, left, center and right pan, and both speeds. Peak −6.6 dBFS. Whole-clip RMS −48.8 to −30.8 dBFS.
- `node work/foley/browser.mjs` and `node work/foley/browser.mjs firefox` exercise native Web Audio graphs and real page gestures. Optional environment variables `FOLEY_BROWSER` and `FOLEY_DRIVER` select an installed executable and matching Playwright module. Chromium 148 and Firefox 146 passed the native 48 kHz render, gain, pan, overlapping boards, mute, stop, interruption, resume and disposal checks. Six simultaneous identical rook clips peaked at 0.741 in each browser. Muted output and the tail 20 ms after stopping were silent. Safari and iOS were unavailable for a listening or browser test.
- Strict TypeScript checking passed for every file in this folder. The test harness uses the project's existing development tools. Runtime code has no library dependencies.
