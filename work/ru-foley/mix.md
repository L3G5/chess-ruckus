# Play the object

The ordinary capture already has a soft start, one shared knock and the sound of the winning piece settling. Keep those. Accent a gesture before or after the knock so the object can tell its part of the story. Any additional voice is wordless and obeys the existing voice setting.

- Read `../ru-staging/CUES.md` for the visual marks. `levels.mjs` measures both takes of each instrument. A spoon hitting glass reaches its peak almost immediately. A brush or a sigh needs a lead-in, especially at fast playback.
- Let the left and right edges of each little scene stand for the two people. Pass a whisper from one to the other. A shell skips out past the listener. In the train scene a final clink stays with the horse waiting by the tracks.
- The new mechanical sounds use the pitch and timing of the existing voices, percussion and mechanisms. Pair a short dried-out handclap with a cloth noise for the pancake. Two brief sustained pitches a few cents apart can suggest free reeds. A descending minor third and a dry tick give the cuckoo its voice.
- Test the interlude alone and with the existing contacts at normal, fast and stretched speeds. Leave extra room for the short notes in a quiet scene.

## Listening and tests

I listened to the 30 integrated mixes in groups. The quietest accent was the bishop's seed shell, just before the board knock. I moved the initial crack earlier and spread the shell's small impacts out toward the far side. Its measured level over one second rose by 3.2 dB. The ordinary wood contacts and landing remain in the shared score.

- `node --import tsx work/ru-foley/levels.mjs` measures the existing mono sounds.
- `node --import tsx work/ru-foley/mix-check.mjs bp nr nq rq qr` compares the interlude alone with the integrated sound. Any listed pairs are also written in cast order to a local mono review WAV, with extra gain for listening. Runtime playback uses the unchanged stereo mixer.
- `node --import tsx work/ru-foley/foley.test.ts` runs three tests. The sound sequences differ for all 30 pairs. The tests check special moves, reduced motion, voice suppression, stable seeds, fixed pitches during slow motion and 540 offline stereo renders at three playback speeds. Across the test set, the largest peak was −6.8 dBFS and the whole-clip RMS range was −41.0 to −31.5 dBFS. No device speakers or simultaneous games were tested in this pass.
