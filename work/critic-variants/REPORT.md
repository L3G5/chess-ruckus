# Двенадцать дуэтов

Из 67 реплик я бы изменил четыре. В [edits.ts](edits.ts) номера начинаются с единицы, как в режиссёрском плане. В трёх парах меняются оба текста. У мишки меняется только английская реплика. В чистой подборке я не нашёл шуток, которые унижали бы зрителя или группу людей. Самые удачные мишени здесь — тщеславие короля и готовность поверить в любую сплетню.

## Что стоит поправить

1. **postcard-queen, 6.** Где сама сплетня и почему я должен решить, что ферзя поймали так же? «Мы оба уши развесили» отвечает на вопрос короля, пока он держится за ухо. В английском уже было “I’m all ears”. Теперь “I fell for it too” возвращает зрителя на соседнюю доску.
2. **house-across, 6.** Шлейф уходит под основание ладьи. Двери в кадре нет. На словах «Вот тут и расстанемся» ножницы показывают точное место разрыва. “Let’s split up” звучит как конец романа. «По шву» и “At the seam” оставляют ладью с портновской заботой. Оба щелчка в воздухе, ткань остаётся целой.
3. **house-long, 5.** В «Мне ж обратно по клеточке» приходится додумывать глагол сразу после чиха. «Идти» подчёркивает, как долго король будет добираться. “One sneeze and it’s back to square one!” даёт английскому зрителю привычную фразу с буквальным шахматным смыслом. Ладья всё ещё только набирает воздух.
4. **house-swap, 4.** «Тоже пешки забыли?» подхватывает точную отговорку ладьи. В переводе “miss” уводит к чувствам отсутствующих пешек. “Did a pawn forget this teddy, too?” даёт ладье повод предложить королю ту же отговорку, пока она держит его мишку.

## Читка по порядку

| Дуэт | Как звучит по-русски | English on screen |
| --- | --- | --- |
| postcard-pawn | «Уши у вас, говорит, казённые?» — тут слышно маму за две доски. Сохранить вставное «говорит». | “One for each ear” is a good local joke. Both earflaps come down together. |
| postcard-knight | «Голову вниз!» слегка строевая команда, коню идёт. Самое смешное — короткое «А вёдер?» после хвастовства. | “How about buckets?” echoes “oats”. The second clang gives the knight a reason to stay down. |
| postcard-bishop | Самый крепкий шахматный анекдот. «Читаю по диагонали» одновременно оправдание и привычка читать бегло. | Three separate taps and the red diagonal carry the joke. The second pass across the pictures earns the fairly literal English ending. |
| postcard-rook | «Несущая?» стоит всей церемонии. Ладья уже прикидывает, что можно снести. | “May I have this castle?” sets up a dance. The two knocks and the listening pose make “load-bearing” work even with an invisible wall. |
| postcard-queen | Король сам подставляет ухо. Оставить «Цап!» на щипке, дать обоим признаться в одной слабости. | The catch at 5.21 and recoil at 5.63 give the queen time to admit she took the same bait. |
| postcard-again | «Это брюки» — лучшая сухая реплика подборки. Не уточнять, кем вчера была пешка. | “These are the pants” lets the buckle and legs finish the reveal. The first glimpse of the collar stays innocent. |
| house-king | «Видали?» сразу выдаёт хвастуна. Исход понятен с приглашения поклониться, зато стакан король всё-таки ловит. | The applause comes from the rook alone. “They’re applauding!” makes that single conspirator funnier. |
| house-rook | Хорошая арифметика. Ежедневный полив нужен ещё до трёх закатов, иначе финал повиснет. | The three questions match three quick dips. “Since spring!” sounds like a gardener defending a routine. Keep “him” for the flower. |
| house-swap | «А он без вас уже» читается как доверительный шёпот. «Не усну» ещё на слуху, у мишки уже закрыты глаза. Можно оставить недосказанность. | Recover the planted excuse on line 4. The last English line supplies the verb, which the Russian can leave hanging. |
| house-across | «Как привязанный» и «так и тянет» уже всё подготовили. При виде ножниц хочется узнать, где именно они расстанутся. | The clipped second sentence gives the rook a straight face while the king is still expecting romance. |
| house-long | Смешнее всего пауза перед вторым чихом. Последнее слово короля должно успеть в эту паузу. | The ending works as a prediction. There is no second sneeze or trip across the board to narrate. |
| house-standard | Да, «Мяу» угадывается заранее. Зато умывание лапкой и ласка после него — целая вторая шутка. | “It’s good luck” is enough context for viewers unfamiliar with the custom. A longer explanation would delay the king’s reluctant meow. |

## Сверка с постановкой

В первом плане [BEATS.md](../ru-variants/BEATS.md) осталось несколько следов черновика. При обновлении плана у слона стоит указать картинку короны в газете, у ладьи с цветком все три поклона на четвёртой реплике, у пары с ножницами шлейф под основанием ладьи. В [партитуре движений](../ru-variant-acting/BEATS.md), реквизите и звуках три поклона и два щелчка уже согласованы.

Я сверил исходники с листами кадров всех двенадцати сцен в разных комплектах и дополнительно с обратной расстановкой для шлейфа. Можно проверить видимость предметов и положение рук. Переносы субтитров в плеере и впечатление живой аудитории по таким кадрам оценить нельзя.

[Проверка](check.mjs) подставляет [исходные](original.json) и предложенные пары только в памяти. У каждой пары совпадает длина более длинной строки, от которой зависит длительность. Состав, жесты, моменты начала, длительности и все события звука с голосами и без них совпали на скоростях 0,75×, 1× и 2×. В журнале (`check.log`) прошли все 25 тестов реплик, актёров, реквизита и звука, включая 120 стереорендеров.

Из корня проекта проверку можно повторить командой

```sh
TMPDIR="$PWD/work/critic-variants" TSX_DISABLE_CACHE=1 node --import tsx work/critic-variants/check.mjs
```
