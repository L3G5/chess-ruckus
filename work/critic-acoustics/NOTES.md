# Listening to Chess Ruckus

This folder contains independent review scripts. The game imports none of them. I checked the final mix after the timing, prop and playback changes. I used three questions from reading the local comedy references to guide the listening pass. Can you tell the players apart with your eyes closed? Does the noise give away the gag before the prop moves? Can you hear the pause before the answer?

## What changed and how it sounded

| Check | First pass | Rerun |
| --- | --- | --- |
| Missed slap and return swing | The whoosh peaked 350 ms early at quarter speed. Seeking to 37% of the clip lost it altogether. | All 16 measurements at take 42 rounded to the intended millisecond, across four rates from the start and the same seek. |
| Two-line capture scores | 13 of 1,428 runs stopped assigning time after 4 s. In the longest clean Medieval knight versus bishop exchange the meeting sounded 170 ms early and the landing 283 ms early. | Every score matched its action duration. |
| Chasing the cork | At normal speed the sound led release by 78–146 ms. The catch could sound more than a second early at quarter speed. | Across takes 42–49 at both speeds, the pop peaked within 6 ms of release, the swish within 4 ms of the nearest reach and the two hiccups within 24 ms of the blinks. |
| Quiet moves | Across sixteen takes there were 70 groups with identical cues and timings at actual library durations. | Zero groups. All 72 scores per take differed. The separate game test also fixes duration at 1,100 ms and checks six seeds. |
| Move history during capture | A held picture played the rest of the move. Closing history left a silent landing. | The board and sound held together for 3.3 s, then resumed at the same point. |
| M in the player | The key left playback audible. | It silenced the current preview and let the picture continue. |

The clearest knight reads were the little rising whistle, the dive with its falling whistle and the loose stirrup catching and knocking back. All three still ended with the same glass and hoof. In the cast clips, Fizz's close pair of clinks and hiccups and Julep's widely spaced taps had distinct rhythms. The pawn's sheet of paper and the bishop's stuck zipper made good quiet counterpoints. I heard the isolated clap in the queen's routine before the landing.

For a repeatable double toast, use Medieval, take 42, with full motion and automatic close-ups. The 3,192 ms action gave the live camera its full close-up at 1,021 ms. The first glass met at 1,349 ms and the second at 1,793 ms. At those points the action was progressing at 46% and 44% of its average rate. Isolated glass peaks fell within 3 ms of the authored contacts at 0.25×, 0.5×, 1× and 1.5×. The separate toast test checks actual rim geometry.

## Dialogue and levels

The dialogue is written in Russian and English. The performers use wordless voices. In the farewell the low opening and quiet plucks at the end left room for the change of heart. In the lights-out routine the ticks carried the wait. Quiet Hours had an audible knock and answer. Switching languages in the farewell kept the playhead and track count unchanged. Opening the script paused the performance. Choosing the last line started the remaining cues.

The default clean Medieval library at take 42 exposed 551 clips. Rendering every clip at four speeds and all 349 chatter-off clips at normal speed produced 2,553 stereo mixes. None was silent. The highest sample peak was −9.6 dBFS before master volume. Only the bishop promotion had a tail above −60 dBFS at its next loop, a fading string at −46 dBFS or quieter. Nine of the ten adjacent voice overlaps above 35 ms came from the layered cough. The other was two yaps overlapping by 55 ms at 1.5× in the tooth scene. These occur within a line.

A second pass enabled both dialogue options and exercised the four sets at takes 42 and 55. It covered 4,368 variations with 10,608 timed lines and 37,012 cues. Every timed line had a voice cue. Seeking to each line at 1.5× kept the expected cue count. No voice ran more than 10 ms beyond its line. With chatter off, the tested story, table, street and spectator scenes kept the same physical sounds, placements and beats. In 72 variations the chosen pitch, gain or sample changed with the number of preceding cues. Chatter controls the dialogue. Incidental grunts, gasps and hiccups may still accompany ordinary actions. The sound switch mutes everything.

## Repeating the checks

Use Node 22.23 or a compatible newer version from the project root. The catalogue probe invokes the game's library and theatre methods with a stub document and offline stereo buffers. The knight probe poses the festival puppet and reads the actual prop transforms every 0.1% of a move. The first audition includes the original local rehearsal for comparison on the earlier source tree. It disables the rehearsal automatically when the new zipper is present.

```sh
export TSX_DISABLE_CACHE=1
node --import tsx work/critic-acoustics/clock.mjs
node --import tsx work/critic-acoustics/knight.mjs
node --import tsx work/critic-acoustics/audition.mjs
node --import tsx work/critic-acoustics/audition.mjs --second
node --import tsx work/critic-acoustics/catalogue.mjs
node --import tsx work/critic-acoustics/catalogue.mjs --rows
node work/critic-acoustics/transport.mjs
RUCKUS_BROWSER=firefox node work/critic-acoustics/transport.mjs
node --import tsx --test --experimental-test-isolation=none tests/{library,gallery,repertoire,acting}.test.ts work/{foley/foley,ru-toast/toast,ru-luggage/train,ru-resume-audio/audio}.test.ts
```

The last command passed 39 tests. For Firefox use a compatible installed Playwright driver, setting RUCKUS_DRIVER if necessary. The browser check runs a single local Vite instance with its own cache and blocks external HTTP requests. It opens a shared Russian poster, checks watch and mute, changes language, seeks from the script, loops a knight at 1.5× and checks a muted library visit. It then sets up e4 d5 and performs exd5 through the game, opening history with H and returning with Escape.

Chromium 148 and Firefox 146 both passed. A Web Audio analyser sampled the master bus after the pause fade. The peak during the hold stayed below 0.000001 in both runs. On return the analyser caught peaks above 0.11 in both. Samples are periodic and can miss the very loudest transient. The millisecond checks measure digital waveforms against poses, with no allowance for physical speakers, display latency or a stalled browser. Listening used selected digital renders downmixed to mono. No physical devices or audience tests were involved.

Generated JSON, temporary browser data and selected 24 kHz stereo signed 16-bit little-endian recordings stay in the ignored `.cache/` folder here. For example, after the second audition run you can hear the knight, bishop, rook and queen takes in order.

```sh
ffplay -nodisp -autoexit -f s16le -ar 24000 -ac 2 work/critic-acoustics/.cache/second.s16
```
