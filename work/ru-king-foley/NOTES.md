# Что прикажете делать с севером?

The king gets one square to exercise absolute power. He can decorate himself and he can move north. He would very much like to negotiate with the wind. I took the idea of giving an object the last word from reading the physical humor in *How to Write Funny*. The choices of voice and timing came from the character work in *How to Write Funny Characters* and the sound chapter in *Funny on Purpose*. The four routines have new [synthesized sounds](props.ts).

| Move | Main beats |
| --- | --- |
| Королевский салют | Two tinny awards, one heavy star, the clatter of the first two on the ribbon as he bends under the weight. |
| Всё по плану | The king takes out a compass. The needle hums against the brass housing until he settles the matter with a fingertip. |
| Проверить пол | A gentle touch, a frantic squeak, a soft heel and a march. The last impact is the wood of the chessman. |
| Личный щит | A canopy locks into place. A whistle through the ribs, the fabric turns inside out and two bent ribs vibrate at different pitches. |

The first listen needed more separation between the heel and the final stamp. The second adds the resonance of the umbrella and makes the wind audible through it. The [timing check](score.test.ts) covers both natural takes of each instrument, two directions, six seeds and five speeds. The [browser proof](../russian-comedy/kings-browser.mjs) plays all four in the library and compares both audio channels with the expected score on a 10 ms grid. Chromium, WebKit and Firefox agreed to six decimal places. This measures the samples before browser or speaker processing.

```sh
node --import tsx --test work/ru-king-foley/score.test.ts
node --import tsx work/russian-comedy/kings-browser.mjs
LISTEN_DIR=work/ru-king-foley/.cache TAKE=43 node --import tsx work/ru-resume-audio/listen.mjs k2 k7 k5 k10
```
