import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { street } from '../ru-street'
import { trios } from '../ru-trios'
import { specials } from '../ru-variants'
const clubBits = {"twins":[[0,"Нас опять за одну приняли!","They only counted one of us!","Тсс! Билет-то один!","Shh! We’ve only got one ticket!"],[1,"Я с чёлкой, чтоб нас не путали.","Got bangs so we look different.","Ой! И я!","Oh! Me too!"],[0,"Ты чего так пыхтишь?","Why all the huffing and puffing?","А кто у нас ещё паровоз?!","Who else is gonna be the engine?"],[1,"Я за тебя стишок рассказала!","I recited your poem for you!","А я за тебя конфету съела.","And I ate your candy for you."],[0,"Мы под одну шапку влезем?","Can we fit under one hat?","Влезем. Уши внутрь!","Sure. Fold your ears in!"],[1,"Тебя тоже в угол поставили?","You got sent to the corner too?","Иди сюда! Отсюда мультик видно!","Come here! You can see the TV!"]],"chain":[[0,"Прикроешь, если мама спросит?","Cover for me if Mom asks?","Ты у меня. Дроби. Номер пять.","My place. Fractions. Page five."],[1,"Не бойся! Я за тебя горой!","I’ve got you. Solid as a rock!","А чего гора трясётся?","Why’s the rock shaking?"],[0,"Лови! Я падаю назад!","Catch me! I’m falling backwards!","Наискосок падай!","Fall diagonally!"],[1,"У тебя тут ниточка торчит.","You’ve got a loose thread.","Не тяни! Это весь свитер!","Stop! That’s the whole sweater!"],[0,"Ты мне спину прикроешь?","Can you cover my back?","Ага. Крем где?","Sure. Got any sunscreen?"],[1,"Я тебя ни за что не отдам!","I’d never sell you out!","А сколько дают?","How much are they offering?"]],"mirror":[[1,"Сядь, как я, на шпагат!","Try doing the splits like me!","А ты встань. Я засеку.","Now get back up. I’ll time you."],[0,"Эй! Отражения не хохочут!","Hey! Reflections don’t giggle!","Ты б себя отсюда видела!","You should see your face!"],[1,"Вместе налево! Раз…","Together now! Left! One…","Стой! Налево — это чьё налево?","Wait! Whose left are we using?"],[0,"Вместе в лужу прыгнем?","Jump in the puddle together?","Я прыгну, а ты скажешь «плюх»?","You’ll just say “Splash!” again!"],[1,"Хватит за мной повторять!","Stop copying me!","Хватит за мной… Ой.","Stop copying… Oops."],[0,"Чур я сегодня отражение!","I get to be the reflection!","Тогда протри с той стороны.","Good. Wipe your side, will you?"]],"rim":[[1,"Ну как там? Высоко?","Long way down?","Подкова ещё летит.","My horseshoe’s still falling."],[0,"Можно за край одним глазком?","Can I peek over the edge?","Кис-кис… Нет, кот ещё там.","Here, kitty… Nope. Still there."],[1,"Край! Ещё бы шаг, и всё!","The edge! One more step and…","А кто кричал «Дальше, дальше»?!","Who kept yelling “Keep going”?!"],[0,"Как грива развевается, а?","Look at my mane in the breeze!","Всё, я выдохся. Теперь сам дуй.","I’m done. Blow your own breeze!"],[1,"Что там на сахар ловится?","Any bites on that sugar cube?","Пока только я клюнул.","I’m the only one who bit."],[0,"Государь! Я нашёл край света!","Sire! The end of the world!","А тапок мой там не видать?","Can you see my slipper there?"]],"stable":[[0,"Спи спокойно. Я тебя охраняю.","Sleep tight. I’m on guard.","Так я ж тебя… Хр-р-р…","But I’m guarding you… Zzz…"],[1,"Никого ко мне не подпускай!","Don’t let anyone near me!","Я только яблоко пропущу.","I’ll just let the apple through."],[0,"Если страшно, стукни копытом.","Tap a hoof if you’re scared.","Я уже ямку выкопал.","I’ve dug a hole already."],[1,"Зачем ты мне хвост плетёшь?","Why are you braiding my tail?","Мой меня на круг обогнал!","Mine’s a lap ahead of me!"],[0,"Вдвоём мы любой воз вытянем!","We could pull any cart together!","Тсс! Вон мужик с телегой!","Shh! Here comes a guy with one!"],[1,"Я за тебя в огонь и в воду!","I’d swim an ocean for you!","Давай в воду. И с мылом.","Please do. Take some soap."]],"fianchetto":[[1,"Я вам вид не загораживаю?","Am I blocking your view?","Только прямо. А я туда ни ногой!","Straight ahead? I’d get lost!"],[0,"Отсюда весь ваш двор видно!","I can see your whole yard!","Мам, у нас что, няня — слон?!","Mom! A bishop for a babysitter?!"],[1,"Вы мне весь затылок нагрели!","My neck’s hot from your breath!","Повернись. Щёчки погреем.","Turn around. Cheeks next."],[0,"Пешка, я у тебя за спиной.","Pawn, I’m right behind you.","Почешите. Повыше… Левее…","Scratch there. Higher… Left…"],[1,"Кто там сопит у меня за спиной?","Who’s snuffling behind me?","Тсс! Я в засаде. Апчхи!","Shh! I’m in hiding. Achoo!"],[0,"Мимо меня мышь не проскочит!","Not even a mouse gets past me!","А если проскочит, не визжите.","If one does, try not to scream."]],"pin":[[1,"А хвостом махнуть можно?","Can I swish my tail?","Можно. Королю как раз жарко.","Do. Your king could use a fan."],[0,"А что ж вы даже не дрожите?","How come you never tremble?","За меня вон король дрожит.","My king does it for me."],[1,"А если я всё-таки прыгну?","What if I jump anyway?","А король? С его-то коленями?","And your king? With those knees?"],[0,"Что это вы на месте скачете?","Why are you jogging in place?","Шагомер уже пять вёрст насчитал!","My watch says five miles!"],[1,"За мной король. Не смешите!","My king’s watching. Be serious!","А он вам заячьи уши делает!","He’s giving you bunny ears!"],[0,"Замрите! С вас лепить буду.","Freeze! I’ll sculpt you.","А можно сразу из шоколада?","Can you do me in chocolate?"]],"battery":[[1,"Теперь гляди в оба!","Keep both eyes open!","По одному, Ваше Величество?","One each, Your Majesty?"],[0,"Мы с вами на одной линии!","We’re on the same line!","Давно. Хватит в трубку дышать.","Quit breathing into the phone."],[1,"Слон! Опять едем наискосок!","Bishop! We’re veering off again!","А вы руль-то отпустите!","Then let go of the wheel!"],[0,"На счёт «три». Раз… Два…","On three. One… Two…","Раз! Королева всегда первая!","One! Queens always come first!"],[1,"Слон, что вы так пыхтите?","Bishop, why are you panting?","У вас на шлейфе дети едут!","Your train’s got passengers!"],[0,"А если нас обоих заметят?","What if they spot us both?","Кланяйся! Вдруг захлопают.","Take a bow! They might clap."]],"connected":[[0,"Ой, я тебя теперь вижу!","Oh, I can see you now!","Погоди! Я шторы задёрну.","Quick! Let me draw the curtains."],[1,"Соседка! Мне бы щепотку соли!","Can I borrow a pinch of salt?","Лови! Ой, я с солонкой!","Catch! Oops, shaker and all!"],[0,"Я тебе машу, машу…","I’ve been waving for ages…","А я думала, ковёр колотишь.","Thought you were beating a rug."],[1,"Ау-у! У меня тут эхо!","Hellooo! I’ve got an echo!","Сама ты эхо!","Who are you calling an echo?!"],[0,"Ну как я издалека?","How do I look from a distance?","Красавица! Ближе не надо.","Gorgeous! Don’t come any closer."],[1,"Бежим друг другу навстречу!","Let’s do a running hug!","А тормозить-то мы умеем?","Which of us has brakes?"]],"openFile":[[1,"Куда все пешки подевались?!","Where did all the pawns go?!","Я гудок починила.","I fixed my horn."],[0,"Свободно! Я с ветерком!","All clear! Feel that breeze!","Корону! За короной давай!","My crown! Go after my crown!"],[1,"Как ты всех пешек выманила?","How’d you lure the pawns away?","«Кому добавки — вон туда!»","“Seconds, anyone? That way!”"],[0,"Сейчас как разгонюсь!","Open road! I’m flooring it!","Стой! Я «СТОП» не дописал!","Wait! I’m still writing STOP!"],[1,"Ты чего стоишь? Путь свободен!","Why stop? The road’s clear!","Я без пешек парковаться боюсь.","I need pawns to park between."],[0,"Ваша дорожка, государь!","All clear for you, Sire!","Нумеруй. Я в классики!","Number the squares. Hopscotch!"]],"opposition":[[0,"Между нами пустая клетка.","One empty square between us.","Осторожно! У меня там картошка!","Careful! My potatoes are there!"],[1,"Давайте встретимся посередине!","Let’s meet halfway!","А давайте вы первый.","By all means. You first."],[0,"Вы на мою половину зашли!","You’re on my side!","Это тень! Сейчас подберу.","It’s my shadow! I’ll tuck it in."],[1,"Руку мне пожать хотите?","Want to shake my hand?","Да я до перца тянусь!","Just the pepper, thanks."],[0,"Поставим между нами фонтан?","How about a fountain in between?","Давайте. А плеваться кто будет?","Sure. Which of us gets to spit?"],[1,"Объявим клетку нейтральной.","Let’s declare it neutral ground.","Поздно. Ваш кот уже лёг.","Too late. Your cat’s settled in."]],"early":[[1,"Ваше Величество! Вы уже встали?","Your Majesty! You’re up already?","Я во сне хожу. Я далеко?","I sleepwalk. How far did I get?"],[0,"Я уже тут! А ты где застрял?","I’m here! What’s keeping you?","Четвёртый сапог натягиваю!","Pulling on boot number four!"],[1,"Вы куда без свиты?!","Where’s your entourage?!","Я от свиты.","That’s who I’m running from."],[0,"Выход королевы! Где оркестр?","I’m on! Where’s the band?","Пока храпят. Но в ноту!","Still snoring. In tune, though!"],[1,"Вы ж велели до утра не будить!","You said to let you sleep in!","А кто всю ночь во сне скакал?!","Who galloped in his sleep?!"],[0,"Чего ты ждёшь? Я ж вышла!","I’m out! What’s the holdup?","Вашего «Ой, ключи!»","Your usual “Oops! My keys!”"]]} as const
import { clubTitles } from '../ru-club/titles'

const cast = {
  twins: 'pp', chain: 'pp', mirror: 'pp', rim: 'nk', stable: 'nn', fianchetto: 'bp',
  pin: 'bn', battery: 'bq', connected: 'rr', openFile: 'rk', opposition: 'kk', early: 'qn',
}
const keys = Object.keys(cast) as (keyof typeof cast)[]

test('all twelve club pairs have six two-turn dialogues, both leads and the right colors', () => {
  for (const collection of [clubTitles, clubBits]) {
    assert.deepEqual(Object.keys(collection).sort(), [...keys].sort())
  }
  for (const key of keys) {
    const [, , a, b, friendly] = clubTitles[key]
    assert.equal(a + b, cast[key], key)
    assert.equal(friendly, !['pin', 'mirror', 'opposition'].includes(key), key)
    const rows = clubBits[key]
    assert.equal(rows.length, 6, key)
    assert.deepEqual(new Set(rows.map(([lead]) => lead)), new Set([0, 1]), key)
    for (const row of rows) assert.equal(row.length, 5, key)
  }
})

const textPairs = keys.flatMap(key => {
  const [titleRu, titleEn] = clubTitles[key]
  return [[titleRu, titleEn], ...clubBits[key].flatMap(([, a, b, c, d]) => [[a, b], [c, d]])]
})

test('club lines and titles are short, clean and work for either color', () => {
  assert.equal(textPairs.length, 12 + 72 * 2)
  for (const [ru, en] of textPairs) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]|ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука/iu)
    assert.doesNotMatch(en, /[а-яё]|\b(?:black|white|damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu)
    for (const line of [ru, en]) {
      assert.ok(line.length <= 32, line)
      assert.equal(line, line.trim(), line)
      assert.doesNotMatch(line, /[\t\r\n]|\s\s/u)
    }
  }
})

test('both club readings and titles are unique across the previous dialogue collections', () => {
  const seen = new Set<string>()
  const normalize = (line: string) => line.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  function collect(value: unknown) {
    if (typeof value === 'string') seen.add(normalize(value))
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  collect([anecdotes, afterDark, interludes, finales, liveBits, serials, street, trios, specials])
  for (const catalog of [classicRu, libraryRu, medievalRu, modernRu]) collect(Object.entries(catalog))
  const duplicates: string[] = []
  for (const line of textPairs.flat()) {
    const id = normalize(line)
    if (seen.has(id)) duplicates.push(line)
    seen.add(id)
  }
  assert.deepEqual(duplicates, [])
})
