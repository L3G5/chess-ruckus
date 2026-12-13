# Соло с оркестром

The queen decides what the audience will hear. That works until her scarf, her crown and the popcorn insist on their own solos. I drew on the sound design in *Funny on Purpose*, casting in *How to Write Funny Characters* and the examples of physical humor in *How to Write Funny*. The rhythms and sound effects are original.

| Scene | Musical cue | What it reveals |
| --- | --- | --- |
| Премьера | A bright rising chirp and a descending reed note | A snap of the wrist and even the sad mask has to give her a happy ending. |
| С балкона | A rustle of silk, the fabric catching air and a short inhalation | The queen meant to wave. It takes both hands to get her scarf under control again. |
| Аншлаг | Two hollow knocks | While trying to applaud, the diva manages to get a standing ovation out of the popcorn. Listen for the much softer patter on the way down. |
| Арпеджио | Two close drones under a changing top note | Each hop sounds one stroke. After three strokes the crown ornaments begin to shake. |

The three [string attacks](props.ts) each brush across a pair of nearly unison strings and a third carrying the tune. The same A major chord survives a change of take. The pluck position and the time between individual strings can vary. The [timing checks](score.test.ts) cover four distances including a diagonal, six seeds, five speeds and both opt-outs. The [preview check](../russian-comedy/queens-browser.mjs) compares the stereo source with the score on a 10 ms grid and opens a performer from bilingual search.

```sh
node --import tsx --test work/ru-queen-foley/score.test.ts
LISTEN_DIR=work/ru-queen-foley/.cache TAKE=43 node --import tsx work/ru-resume-audio/listen.mjs q0 q4 q1 q11
node --import tsx work/russian-comedy/queens-browser.mjs
```

The listening command writes `listen.wav` to the chosen folder. These are digital checks before output through speakers.
