# У нас всё под контролем

Read about sound and editing in *Funny on Purpose*, the clash between character and setting in *How to Write Funny Characters* and physical comedy with subtext in *How to Write Funny*. I applied those ideas to the sound of an inspector who has misplaced his authority.

- **Грузовой лифт**. The pawl finds its notch. Two bolts catch. The jack collapses at the inspector's command. Then let the listener wait with him for gravity.
- **Кирпич к кирпичу**. Three dry ceramic taps rise in pitch, but it is the inspector himself who rings. A little grit settles on the helmet.
- **Дорожный каток**. The first bolt hits a low note. The drum picks up a whole road with a sticky rasp. At the end the same bolt sounds much lighter.
- **Одобрено**. Play the fall and rise of the very same desk buzzer. One flip of a clipboard changes the department's answer.

The [instruments](props.ts) accept the same seeded noise as the rest of the orchestra. A struck surface uses a few resonances and a short contact sound, with the softer attacks aligned by the loudest 10 ms of each take. The [score test](score.test.ts) plays six seeds at five speeds over one, three and seven squares for each of four routines. The [browser check](../russian-comedy/rooks-browser.mjs) samples both channels in the real preview, then finds the objects by name in both languages.

```sh
node --import tsx --test work/ru-rook-foley/score.test.ts
LISTEN_DIR=work/ru-rook-foley/.cache node --import tsx work/ru-resume-audio/listen.mjs r0 r2 r6 r8
node --import tsx work/russian-comedy/rooks-browser.mjs
```

The listening command writes `listen.wav` to the chosen folder.
