# Конь задаёт темп

The knight can make a fine entrance. He has never managed to put a stop to one. My guides were the sound chapter of *Funny on Purpose*, the character work in *How to Write Funny Characters* and the use of subtext in *How to Write Funny*. I kept the hoofbeats from the existing four jumps.

| Scene | Cues |
| --- | --- |
| Не с той ноги | The edges chatter on ice. Two tips strike. The bindings spring apart. |
| Деликатная икота | A high paper horn, a hand closing the outlet and a much lower note from the far side. Each hiccup leads its own reed. |
| Парадное приветствие | The wires hum under a four-stroke roll. Both sticks go up, the snare hits his face and the loose buckle catches. |
| Считаем повороты | He raises a tiny rooster. A gust spins the bird, which locks on the shaft and crows at the parade leader. |

The [second mix](props.ts) lowers the drum tone, brings up the last stroke and gives the rooster an extra note. The original hiccup timing followed the tallest individual sample. The most audible part of the first take lagged it by 14 ms. The revised timing follows the loudest 10 ms of each take.

The [score test](score.test.ts) checks normal knight distance, six seeds, five speeds and the two opt-outs. The [browser check](../russian-comedy/knights-browser.mjs) plays all four routines at their selected rates, measures each channel, switches to the enlarged shot and checks bilingual searches.

```sh
node --import tsx --test work/ru-knight-foley/score.test.ts
node --import tsx work/russian-comedy/knights-browser.mjs
LISTEN_DIR=work/ru-knight-foley/.cache TAKE=43 node --import tsx work/ru-resume-audio/listen.mjs n1 n6 n8 n9
```
