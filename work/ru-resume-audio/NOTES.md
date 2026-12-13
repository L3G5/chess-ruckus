# Секунду! / Hold it!

The [listening review](../critic-acoustics/NOTES.md) found that visiting the record during a capture left the actors hanging in midair while the rest of the move played on the speakers. Opening a clip could destroy the rest of the score. In the reverse direction an old preview could be audible for a moment on the board.

## The interruption test

Play e4 d5 exd5. In the middle of the capture, open the library and watch a knight, return to the board, switch tabs, return again, look at history, then finish the capture. The supplied script simulates the visibility change. It visits the real dialogs and observes real Web Audio buffers. The UI may play its own short tap when a menu opens.

Chromium, Firefox and WebKit all froze three times. Each time the source restarted with the exact same stereo buffer and at the playhead offset, rounded to the nearest millisecond. Both kings and both boards use the game clock. A separate analyser check held the pose in history for 3.3 seconds. The largest sampled output in the hold stayed below 0.000001 on a scale from zero to one. These checks exclude physical speaker and screen delay.

Cancelling a voice removes it from the held tracks too. A position jump, a new game or a return with sound off drops the waiting voices. Cancelling a draft mute can still restore them. The preview uses a fresh cue sheet for each seek and the speaker can rejoin at the current speed.

## Short listening reel

Run these commands at the project root. The first writes `.cache/listen.wav` here, about six and a half seconds of uncompressed stereo at 24 kHz.

```sh
node --import tsx work/ru-resume-audio/listen.mjs p3 n6 b1 r0 q4 k10
node --import tsx --test work/ru-resume-audio/audio.test.ts
node work/ru-resume-audio/interrupt.mjs
node work/ru-speaker/browser.mjs
node work/ru-resume-audio/public.mjs
node work/ru-resume-audio/public.mjs --pages
```

The last two need a production build or GitHub Pages respectively. Try the knight with the hiccups just after the first second, followed by the bishop zipping his lips. Listen for the elevator bell at the rook’s stop. In the separate [cork chase](https://l3g5.github.io/chess-ruckus/?clip=n10&set=medieval&take=42&lang=ru) the sound of the cork should come with its launch, even in a take where the knight is late to leave the ground.

The instrument timing follows each take’s actual gesture. A half-played whoosh skips the samples that have passed, including when the player changes speed during the swing. At normal and quarter speed across eight takes the cork pop and catch measured within 6 ms of the corresponding gestures. The two hiccups fell within 24 ms of the blinks. The palm passed on cue in all 16 measurements of the two missed slaps. The full 72 quiet moves were distinct at a common 1.1-second duration on each of six seeds. The [meter](../critic-acoustics/catalogue.mjs) checked 2,553 mixes across speeds and chatter choices. None were silent or above the master limiter threshold.
