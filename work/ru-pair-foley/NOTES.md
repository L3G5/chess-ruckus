# What gives the game away?

The first rap is too polite. The rook leans closer. Now one wooden knock gets a squeal out of a hinge. A rook with room to fall gets a second landing. With neighbours in the way, shorten the swing and leave that thud out.

The dance starts on a bass pluck. The bellows answer twice. The heel turns and the music gives way to a hiccup. The signature uses four nib strokes, then the second panel unfolds. A square wooden knock in the middle of either of those routines would obscure the joke. Ordinary piece sounds still work with antics switched off.

[The score](index.ts) gives each hit a place on the motion clock. The mixer compensates for the measured attack of both timbres and the slower clock around contact. The longer of the Russian and English captions sets the minimum time to hold the setup. A language change keeps the clock steady.

* [Timing and level tests](score.test.ts) measured the strongest ten milliseconds of the dry samples and auditioned the stereo bounces numerically. Across the first three pairs, 144 mixes peaked at 0.485. Whole-clip RMS ranged from 0.0087 to 0.0396.
* [The browser test](../russian-comedy/duets-browser.mjs) runs the player at four rates and compares its actual stereo source to an independently rendered score at ten-millisecond intervals. All four cases in each of Chromium, Firefox and WebKit matched locally. Hardware playback latency is outside this comparison.
* For an audition run `node --import tsx work/ru-resume-audio/listen.mjs pxr qxn kxq`. The two characters speak in subtitles. The audio carries their actions, with no recorded speech or remote samples.
