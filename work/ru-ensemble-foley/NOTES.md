# Когда вздрагивает вся доска

## Что подсказали книги

* В *Funny on Purpose* я перечитал разделы о ритме, озвучании и монтаже. В сцене с блином свист обрывается в полёте. Перед шлепком есть миг, когда ещё веришь, что его поймают.
* В *How to Write Funny Characters* вернулся к главе о лидере в комедийном ансамбле. Король приказывает электричке стоять. Двери смыкаются у него на носу с маленьким до обидного деловым щелчком.
* В *How to Write Funny* перечитал главы о подтексте и физической комедии. На общей фотографии затвор щёлкает дважды. По тому, как старательно сработала вторая вспышка, уже ясно, какой снимок повесят на стену.

## Партитура

На всю доску играем одну дорожку. Три точных момента для каждого номера задаёт [актёрская партитура](../ru-ensemble/index.ts). При мате после последнего акцента есть время разглядеть лица.

| Номер | Первый сигнал | Второй сигнал | Что произошло |
| --- | --- | --- | --- |
| Двери закрываются! | Две ноты на кварту вниз | Створки сходятся с обеих сторон | Колёса стучат на стыке. Конь тормозит |
| Горячую дали! | Вентиль скрипит | В трубе булькает воздух | Струя попадает на обе команды. При мате слышна последняя капля |
| К доске пойдёт… | Линейка отскакивает от стола | Раскрывают журнал | Звонок спасает класс |
| Сейчас вылетит птичка! | Фотограф протягивает плёнку | Первый кадр | Вторая вспышка ловит рожки над короной |
| Блин на потолке | Масло шипит | Взмах сковородки | Прилипает середина, затем края. Обратно ничего не летит |

## Wiring

Call `scoreEnsemble(take, mate, seed, durationMs)` from [index.ts](index.ts) once at the start of the reaction. Use the index in `ensembleTakes`, the shared move seed and the actual duration of the gestures. Check lasts 830 ms and mate lasts 1,430 ms. Multiply by .71 on a fast board. Both sides share the same track. Play it through `sound.line(score, 0)` alongside the game's regular check, win or mate cue. A fresh score on each `sound.preview` call preserves the accents when the library seeks, as that method consumes the score. It applies its own playback rate.

The [bell, bubble, splash, sizzle and splat](props.ts) use the existing [sample bank](../foley/instruments.ts) for seeded variation, filtering, normalization, fades and caching. No new voices. The door borrows the impact from the check cue. Only the latch and the two sliding panels play on the ensemble track. The first bell used two glass sounds and a ratchet. A shorter bell with a rebounding clapper gives the reaction time to settle at fast playback.

## Rehearsal

The [five tests](foley.test.ts) check the two sample variations, exact repeats, all three accents, level balance, silence before the splat and invalid inputs. The wider sound suite passed 82 tests. TypeScript passed with the project settings.

The [level sweep](levels.ts) covers 5,760 cases at 24 kHz with 48 seeds. The live mix includes the tail of a queen move, a knight capture, a rook drop or a promotion. Before the master gain the largest combined peak was −11.45 dBFS. The largest increase in energy against the existing cues was 1.37 dB. The isolated preview peaked at −14.56 dBFS across five speeds from 0.25× to 2×. The loudest tail after the cut was −47.63 dBFS.

[Browser rehearsal](browser.mjs) uses native offline Web Audio at 48 kHz. Chromium 148, Firefox 146 and WebKit 26 passed 110 checks each. For each of the ten performances the full `Foley.preview` and centered `Foley.line` outputs matched sample for sample. Mute, disabled antics on the board and a seek to the end returned silence. These checks measure digital audio without physical speakers.

The listening copy runs 29.6 seconds at twice the game gain, with a measured true peak of −6.4 dBFS. It plays check then mate for each scene in order. At 14.8 seconds the same performances return with the usual game signals. The local `preview.wav` and measurement logs stay outside the build. Run from the project root using the [browser settings](../qa/browser.mjs) for the selected engine.

```sh
node_modules/.bin/tsc --project work/ru-ensemble-foley/tsconfig.json
node --import tsx --test --experimental-test-isolation=none work/foley/*.test.ts work/ru-foley/*.test.ts work/ru-*-foley/*.test.ts
node --import tsx work/ru-ensemble-foley/levels.ts --full
node work/ru-ensemble-foley/browser.mjs
node --import tsx work/ru-ensemble-foley/preview.ts | ffmpeg -hide_banner -loglevel error -y -f s16le -ar 24000 -ac 2 -i - work/ru-ensemble-foley/preview.wav
```
