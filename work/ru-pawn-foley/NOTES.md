# Кто выступает?

I used the timing and physical comedy sections of Randazzo's book, the sections on posture and subtext in Dikkers’ characters book, and the description of repetition and surprise in his comedy book. Each pawn has a serious intention. Leave the last noise to the object that interrupts them.

| Pawn | First sound | Payoff |
| --- | --- | --- |
| Профорг | A rallying cry | The megaphone points the wrong way. A brief, low-volume squeal arrives over the speaker’s ear. |
| Генеральная репетиция | Each pleat brushes the next one a little faster | A hook pops, the ribbon flies and the bow lands on the crown. |
| Отбор в тяжёлый вес | The giant red weight gives a little tinkle | The little turquoise one lands with a cast-iron clunk. |
| Придержите лифт! | A wheel sticks, the doors open and the catch gives way | The lift politely announces its arrival. |

I recorded the loudest 10 ms of each of two synthesized takes in the [score](../foley/score.ts). The clock uses that attack time and each move’s own variation in speed. The [listening checks](score.test.ts) exercise 240 stereo mixes, two distances, five speeds and six seeds. They also check that neither props nor voices sound in the two opt-out paths. [Browser playback](../russian-comedy/pawns-browser.mjs) compares the energy in every 10 ms slice of the real source with the expected left and right channels. All four clips matched to six decimal places in Chromium, WebKit and Firefox on the test machine. This measures playback data before the speakers.

```sh
node --import tsx --test work/ru-pawn-foley/score.test.ts
node --import tsx work/ru-resume-audio/listen.mjs p4 p5 p8 p11
node --import tsx work/russian-comedy/pawns-browser.mjs
```

The listening command writes `work/ru-resume-audio/.cache/listen.wav`. The game makes all seven new instruments locally from seeded noise, filters and resonators. Only two takes of any instrument stay in the sample cache.
