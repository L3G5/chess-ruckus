# Seventeen encores for two pieces

## Before writing

I scanned all three supplied books locally and read the passages about timing, duos, performance and surprise. The local reader [read.py](read.py) keeps the references in reading.log (`reading.log`, local rehearsal). The source texts stay out of the artifacts.

* *Funny on Purpose* made me look at the moments when the other actor is listening. A reaction can land after the line ends. The queen's admirer has to notice her finger, look down and **then** produce one very large thump.
* *How to Write Funny Characters* led to a change of status. The king can be very grand in a singing lesson. We hear him demonstrate each register until he finds out which one he really sings in. I'll let the fork quiver in sympathy.
* *How to Write Funny* helped me decide what to withhold. Save the coin until it hits the hat. Give the two kings different footsteps. Once we know why they were walking in circles, let them choose the very same step.

## Rehearsal plan

I'll use the existing instrument cache, the named voice parts and a seeded score. A short wordless stress can carry the Russian and English captions together. Keep effects and voices separable for replay. Place the stress and each physical contact on its fraction of the supplied turn. Match the stereo position of moving pieces by sampling the acting curves. Let the room decay before the next play.

The initial schedule follows the supplied rule of 670 ms plus 51 per character of the longer language, at least 1,250 ms per turn and 340 ms extra at the end. Check the same cues with longer pauses, fast reading, either stereo placement and voices disabled. Compare measured levels to the earlier two-person plays. Check the marks at the places where the contact or its absence is the joke.

## Performance

The [spotting sheet](takes.md) is the first draft. [parts.ts](parts.ts) has all 17 parts. Each entry gives a line and a fraction of that line, a sample or vocal stress, gain and pitch. A letter follows a specific actor, a number places a sound at that X onstage, and an omitted source follows the speaker. The attacks of softer sounds precede the marked accent. The positions come from `finaleOffset` at the accent.

[scoreFinale](index.ts) takes the story ID, seed, millisecond schedule, two named actors in stage order, total milliseconds and a voice switch which defaults to true. It creates a new `Score` on each call. The prop track always gets the same takes even if a listener switches the voices off. Opening and ending stresses use the cast's `personalLine`. A promoted pawn keeps the first sound of her old voice right up to the moment when she discovers her ears. In the walk, B initially leads A by 0.077 of a line. They start landing together at 5.22. The two bow ties straighten on the second and third beats of a single waltz bar.

I kept the first mix in `first.index` and `first.parts`. The initial check put one bishop-scene response up to 29 ms before its line at double speed. Several sung responses also overlapped. I moved the short reply and changed the singing exercise to F. Each register starts in the king's own voice. His last note gets a little help from the fork on the far side of the stage. The separate gain trims on voices and objects match the earlier shows. After the second mix in `second.parts` I moved several more accents a few milliseconds to give fast playback extra clearance.

## Checks

* All nine tests in [foley.test.ts](foley.test.ts) passed. The four two-person, serial, trio and finale score suites passed all 27 tests together. They cover cue marks, stereo position, a full replay split into excerpts, mute behavior, landing poses, the 88 speaking turns and named promotions for all 32 pawns.
* The 170 stereo renders covered 0.75×, 1×, 1.5× and 2× with both voice settings, centered sound, left and right board pans and extra pauses of up to 625 ms in some runs. The peak was −14.18 dBFS before the game master. The highest level after the end of a clip was −46.87 dBFS. Median RMS at 1× was 0.15 dB above the 28 earlier two-person sketches with voices enabled and 0.05 dB above them with voices muted.
* The 256-seed check at double speed covered 4,352 scores and 30,464 vocal accents. The shortest measured gap was 16.10 ms. The stereo renderer runs in memory. The tests use the supplied schedule formula and independent pauses. Browser transport, final library scheduling and physical speakers are outside this rehearsal.
* The initial standalone check of the test helpers exposed a type mismatch in the older paired-show rehearsal after trios were added. [mix.ts](mix.ts) now takes its two-person cues straight from `sketchSequence`. Every reading matched the earlier reference to the reported precision. The standalone strict TypeScript check passed.
* The local `preview.wav` is a 49-second stereo listening copy. The excerpt list is in [preview.ts](preview.ts), with cue times in `preview.log`. The copy adds a constant gain of three and very short fades at the cuts. The game uses only the local synthesizer.

Run from the project root.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-{stage,serial,trio,finale}-foley/*.test.ts
node --import tsx work/ru-finale-foley/levels.ts
node --import tsx work/ru-finale-foley/stress.ts
node_modules/.bin/tsc --noEmit --strict --isolatedModules --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client --skipLibCheck --allowImportingTsExtensions work/ru-finale-foley/*.ts
node --import tsx work/ru-finale-foley/preview.ts | ffmpeg -hide_banner -loglevel error -y -f s16le -ar 24000 -ac 2 -i - work/ru-finale-foley/preview.wav
```
