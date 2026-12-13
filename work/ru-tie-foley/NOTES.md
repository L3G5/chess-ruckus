# Четыре ничьи на слух

I read the sections on sound and editing in Randazzo, on carriage and subtext in Dikkers’ book on characters, and on repetition and physical surprise in *How to Write Funny*. The most useful direction for these four plays was to let the listener guess what comes next. Leave the empty space where the guess goes wrong.

* At stalemate, brush the roller across the square. Answer the first stroke with one very sticky foot. A second, heavier coat lands after the king has learned his lesson.
* The three skips on the record have the same waveform, pitch, level and stereo position. Keep the clicks mechanical. On the third skip the actors get ahead of it. The first mix gave the accordion too much room so I brought it down against the pop.
* The jubilee begins with a sniff, a birthday puff and a brief stutter as the flame goes out. The light comes straight back with a tiny fizz.
* The clasp of the wallet has two moving parts. Leave the shake silent. The moth gets the first and last word, with a flutter across the board.

The score runs on the same clock as the objects. All six new sounds are synthesized locally. The listening copy is an optional development output and the site does not fetch sound files.

```sh
node --import tsx --test work/ru-tie-foley/ties.test.ts
node --import tsx work/ru-tie-foley/listen.mjs
SECONDS_PER_TIE=7.2 TAKE=11 node --import tsx work/ru-tie-foley/listen.mjs threefold
```

The last two commands use FFmpeg to write `work/ru-tie-foley/.cache/listen.wav`. The tests include the exact repeated hits, silent wallet shake and a sweep across reaction lengths and seeds.
