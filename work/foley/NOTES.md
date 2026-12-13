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

## Speaking parts

The advice on vocal consistency and alternate readings in *Funny on Purpose* suggested a rehearsal. Give the same line to two pawns and listen for what each wants. Nell is organizing a meeting. Both fists get a firm syllable, with more weight on the second. Bo is looking for a seat. His voice drops into a low murmur. Jem makes one sharp point and waits.

`speech.ts` scores the 64 names in `writers-room/cast.ts` against the gestures in `double-acts/lines.ts`. Fizz clinks twice in quick succession. Julep leaves a dance step between the two notes. Brick grunts before inspecting the floor, Bolts after. Velvet holds one note. Encore starts singing again halfway through the bow. A promoted pawn keeps the opening of the line and tries out the new job on the last syllable.

Each name keeps the same notes in play and in the library. A take can emphasize the opening, play it straight or lift the ending. A short chirp, a falling murmur and a rising question share the same synthesizer as the role voices. The actor travels by name between boards and styles. Unnamed pieces use the original role sounds. Names have no effect on movement, captures or stunts.

## Playback

Import `Foley` from `./index`. Pass `() => game.time / 1000` to the constructor and share one instance between the two boards. Call `configure(options.sound, options.volume, options)` on settings changes. The third argument is optional. It keeps fast gestures aligned with the stage and silences incidental voices on moves when antics are off. Explicit dialogue is separate. Call `unlock()` inside a player gesture and again after enabling sound to recover a suspended device.

Use `move(spec, durationMs, pan)` once at the start of a move. Pan ranges from −1 to 1. Use `cue(kind, role, pan, stretch, name)` once per reaction. The last two arguments are optional. Live banter uses 1.46× and the actor's name. A close-up uses 1.38×. Fast mode overrides both with 0.71×. Stretch changes the spacing between notes and leaves the pitch alone. A single `slap` scores the dodge and either `mock` or `rude` scores the caught look. The dialogue accent waits out these stunts by skipping overlapping calls. Use `pauseBoard(true)` when opening a dialog or hiding a tab. `pauseBoard(false)` on the first visible frame restores the current board sounds at the game clock offset. Menu clicks and library playback can run independently during the pause. `stopPreview()` ends only the clip. Use `stop()` for position jumps and `dispose()` on teardown.

Use `preview(action, role, durationMs, seed, from, rate, reply, names)` to play a library clip. The last two arguments are optional. For a solo use `undefined, [name]`. For Rivals use the reply role and `[leadName, replyName]` in speaking order. The left actor starts at 8.2% and the right at 50.3%. Each named part has 36% of the clip for its gestures, leaving space for the final reaction.

All audio comes from code. The instruments combine decaying modes, filtered noise, and a pitched breath source passing through two sets of vowel resonances. The mixer reuses up to two takes of each instrument and varies pitch, gain and staging. Move seeds support replay. Independent cues draw a fresh seed. A [series of interruptions](../ru-resume-audio/NOTES.md) exercises the two clocks. A single stereo Web Audio buffer plays the entire action including the early room reflections. There is no frame timer, speech service or audio download. A soft peak limit covers simultaneous actions. Six clips may play at once.

## Sound for the four paired routines

A band of short noise bursts simulates an open palm. The mosquito routine places a loud clap at 42.2% and two small answering claps from the far side of the image. The returning hand plays a spring and a frightened hiccup. Two glass notes pass the crown from the queen to the impersonator. A clipped aria in the bowing scene gives way to two taps of the royal baton and a pair of increasingly low squeaks. The same normalized timeline drives playback and in-game close-ups.

## Listening pass and verification

The first mix sounded too pitched on landings and the slide competed with the feet. I added irregular, short surface noise to the impact, shortened upper resonances and reduced the ordinary slide. The queen eases into her high note. Normal and fast gestures now place the loudest part of the glove sound at the crossing.

- `node --import tsx work/foley/foley.test.ts` runs nine checks. The 1,374 full-volume movement, reaction and unnamed clips peaked at −5.7 dBFS with whole-clip RMS from −48.8 to −28.7 dBFS. The 512 named solos, including all 128 promotions, peaked at −15.7 dBFS with RMS from −40.7 to −31.1 dBFS. All 68 Rivals pairings also passed the stereo render and voice checks.
- `node work/foley/browser.mjs` and `node work/foley/browser.mjs firefox` exercise native Web Audio graphs and real page gestures. Optional environment variables `FOLEY_BROWSER` and `FOLEY_DRIVER` select an installed executable and matching Playwright module. Chromium 148, Firefox 146 and WebKit 26.0 passed the native 48 kHz render, gain, pan, overlapping boards, mute, stop, interruption, resume and disposal checks. Six simultaneous identical rook clips peaked at 0.741 in all three browsers. Muted output and the tail 20 ms after stopping were silent.
- All three browsers matched Nell's live waveform to her solo preview at the same tempo and seed, put Nell and Art on their own sides, then played just Art's reply after a half-speed seek. These are signal checks. Perceptual recognition of the cast still needs a human listening test. Temporary libraries and a matching Playwright driver let the Linux WebKit build run locally. No Safari or iOS devices were tested.
- Strict TypeScript checking passed for every file in this folder. The test harness uses the project's existing development tools. Runtime code has no library dependencies.
