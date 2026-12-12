# Две фигуры в одном дворе

The supplied reading on sketches, characterization, visual comedy and revision preceded the Russian pitches. The texts stay private. All dialogue here was written for these chess roles.

## Черновики и правка

[Заявки](pitches.md) и [первая читка](reading.ru.md) сохраняют русский этап до перевода. В [репертуаре](index.ts) 28 сцен на двух актёров. Реплики можно читать подряд по одному языку. Число слева обозначает исполнителя, 0 или 1 в порядке ролей в паре. В начале всегда говорит первый актёр.

* У очереди было два решения. Две встречные пешки объясняли бы зрителю, почему им не разойтись. Конь получает то, что хочет, прямо во время разговора. Второе решение лучше играется.
* Для дачи напрашивался кабачок. Оставил его соседнему номеру и выбрал стакан воды, который приходится пить уже восьмое лето. Слово «восьмое» здесь маленький подарок внимательному зрителю.
* У короля, который доказывает, что заменить можно любого, убрал нравоучение. Заявка на обед звучит безобидно, а паникует начальство всерьёз.
* В «Вилке» заменил «ферзя» на «королеву», чтобы «она» в последней реплике не спотыкалось о мужской род. В купе, наоборот, оставил «два ферзя». Там смешнее делить одинаковую должность.
* «Подровнять» выдавало, куда зашёл король, ещё до первой реплики. Вопрос «Как обычно?» одинаково годится для стрижки и рокировки.
* В английской версии покупатель и продавец передают друг другу ответственность за коня, повторяя “your knight”. В русском это делает местоимение. Для дырявой крыши хватило двух английских слов, “Crown first.” Английский оркестр отстаёт этажом, русский подъездом.
* В финале разговора двух пешек оставил признание. Они единственные во дворе, кому от повышения нужна возможность вернуться. В паузе после этого ответа не нужна гримаса.

## Staging opportunities

All 28 can play without visible objects. Suggested sound accents are optional. Numbers here count lines starting at zero, as in the sampler.

| ID | Business worth giving time to |
| --- | --- |
| just-asking | The pawn follows a jump with its eyes. The knight turns around to take charge of the line. |
| office-hours | The rook grants itself a new office by changing the hand that holds the file. |
| solemn-oath | Let a hand rise in solemn promise before both bishops check the floor. |
| quiet-hours | Knock against a pipe. The queen conducts the knocks and gives the last entrance a withering look. |
| summer-guest | Start with a small sip. Try the tiniest step back, then settle in for the summer. |
| lights-out | One downward tap during line 2. Transfer a pendulum twitch to the other king. A click or a switch in the ticking would help. |
| anybody-home | Listen together after “Check!” A tiny clink before the last line would reward the pause. |
| to-let | The rook indicates a discreet diagonal route past the occupant. |
| lower-bunk | Give each piece a different imagined bunk. The pawn grows until they almost meet eye to eye. |
| curtain-call | Count the bows. Show the second queen standing a fraction before she understands. |
| pay-talk | A pawn turns to leave. The king reaches after the pawn and goes quiet as the pawn turns back. |
| moving-day | Hoist opposite ends of an invisible wardrobe. The knight points to a different building. |
| after-dinner | The queen assigns the king two compact beats with a finger. The king follows the route. |
| roof-leak | Trace the trajectory of a jumping crown into the ceiling. Both rooks look up at the hole. |
| pastry-case | The knight accidentally demonstrates the leap and protects a tall cake on landing. |
| pas-de-deux | Give line 1 three distinct beats. The queen has to catch herself. Let the couple try again on line 4. |
| counting-pawns | Mime the jumps, then make the sleepless knight the one doing the work. |
| anonymous | The bishop hides behind an invisible newspaper. The pawn scans the empty board. |
| fork | Point in two directions. The king leans in to share a private embarrassment. |
| kitchen-duty | Mop with measured skips. A warning hand freezes the action. |
| monument | Strike a regal pose, then shrink behind a suddenly necessary pedestal. |
| screen-test | The queen checks the framing and settles down for a nap. |
| farewell | Let both pawns reach once, without a second gag. |
| eye-test | Cover one eye. Cover both. The doctor attempts to undo the second instruction. |
| work-party | The knight flexes, then sags with an armload. |
| market-day | Exchange a brisk handshake. Track an offstage impact and let the buyer follow the pointing finger. |
| short-or-long | A crown adjustment, two beats of castling, a startled hand to the head. |
| knitting | A small continuing hand motion turns into an enormous span. |

## Reproducible check

Run `node --import tsx work/anekdot/audit.ts`. The first edition has 125 spoken turns, 20 different cues and all 21 unordered pairs. The longest Russian line has 46 characters and the longest English line has 53. Both longest titles have 22. The scripts use the grammatical genders of the chess roles and work independently of a named cast. A different localized cast may want its own reading of a few gendered lines.

A second reading against the human figures caught some overly specific grammatical genders. The train passenger is now addressed as «душа моя», the newspaper gives away its source with «На всю доску одна пешка!», and the summer guest, knight and bishop tell their stories without assigning themselves a gender.
