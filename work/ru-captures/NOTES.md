# Третий выход

Сначала я прочитал в трёх местных книгах разделы про юмор ситуаций, подтекст, жест, голос персонажа, форму скетча и редактуру. У пешки очередь, садовый участок и мечта о повышении. У коня продолжается свадьба. Слону надо первым узнать, кто у кого был. Ладья отвечает за дом, ферзь за публику, а король с удовольствием позирует, пока не прилетели голуби. Из этого я собрал тридцать сценок. Текст, шутки и диалоги здесь оригинальные.

В `plans.ru.md` лежат начальные замыслы. В `BEATS.md` я описал движения для постановки. В `first.ru` сохранились варианты реплик, в том числе несколько проб, на которые не хватило бы двух фраз. В `draft.bilingual` первый двуязычный отбор. Игре нужен только `index.ts`.

Для английской версии я оставлял общий ход шутки и по возможности оба смысла фразы. В очереди «за вами» работает и по-английски. В сценке с кукушкой по-русски смешно уже то, что она съехала. В английской версии она уволилась из-за рабочего графика. Для коня, который умеет играть на вилках, достаточно знать одно шахматное слово на каждом языке.

## Checks

Run `node --import tsx work/ru-captures/captures.test.ts`. The three checks cover the table, language and size of each caption, clean language and repeated text across the initial Russian repertoire, earlier captures and all four English sets. Each key has three exchanges. The first integer identifies the speaker who opens the exchange. Zero starts with the mover, one with the other piece. The two languages keep the same order of speakers.

| Language | Longest title | Longest speech | Longest exchange |
| --- | --- | --- | --- |
| Russian | 23 | 40 | 67 |
| English | 25 | 38 | 68 |

The 90 exchanges have 360 distinct speech strings. These measurements count characters. UI wrapping depends on the cast label, screen width and font.
