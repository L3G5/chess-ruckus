# А снизу ответили

A neighbour below has finally had enough. Listen for two small taps and one angry honk. The joke works with the chat turned off. After reading the physical humor in *How to Write Funny*, the character work in *How to Write Funny Characters* and the sound chapter in *Funny on Purpose*, I tried letting the surface of a chessboard speak for itself.

| Scene | Cues |
| --- | --- |
| Узнаю раньше всех | The trumpet opens. A hollow tap, a pause, a second tap and a short impatient answer through the bell. |
| Начистить нимб | Two rubs of a cloth. The ring shines, slips, clinks against a finger and whistles twice as it spins. |
| Ничего не слышу | A woolly slap. Between the mittens a secret emerges with the ear. A second slap stops it halfway. |
| Ложная скромность | As the bishop catches his breath, a plinth ratchets into place in two sections. Each catch is a different pitch. |

[The instruments](props.ts) are synthesized in the browser. The first pass put the second question on top of the brass answer. I softened the second tap and extended the darker end of the note beyond the landing. The statue needed a clearer run of teeth before each catch.

[The timing test](score.test.ts) checks the loudest 10 ms on both takes of each sound, at four diagonal lengths, six seeds and five speeds. It also checks normal landing sounds with comedy or motion turned off. [The public controls](../russian-comedy/bishops-browser.mjs) reproduced the stereo mix in Chromium, WebKit and Firefox. The browser test measures the source before speaker playback.

```sh
node --import tsx --test work/ru-bishop-foley/score.test.ts
node --import tsx work/russian-comedy/bishops-browser.mjs
LISTEN_DIR=work/ru-bishop-foley/.cache TAKE=42 node --import tsx work/ru-resume-audio/listen.mjs b2 b3 b8 b11
```
