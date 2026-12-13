import {kingAsides} from '../ru-king-stories/lines'
import {queenAsides} from '../ru-queen-stories/lines'
import type {Business} from '../ru-quiet-lines/model'

// Spoken if selected from Moves. In a continuing game the original narrator
// still gets the recorded chapter in the right order.
export const storyAsides={
  r12:[
    ['Пост сдан. Мяч принят.', 'Sentry duty over. Fetch duty begins.'],
    ['Посторонним вход воспрещён. Кидай ещё!', 'No trespassing. Throw it again!'],
    ['Кусаюсь с девяти. Сейчас без пяти.', 'I start biting at nine. It’s five to.'],
    ['Смотрите запись. Мяч первый начал!', 'Check the footage. The ball started it!'],
  ],
  r13:[
    ['Аист, все дома. Кроме дома.', 'Stork, everyone’s home. Except the house.'],
    ['Аист, кто записал меня в недвижимость?!', 'Stork, who said I had a fixed address?!'],
    ['Аист, вон к графу! Он наследника ждёт!', 'Try the count! He’s expecting an heir!'],
    ['С доставкой до двери. Дверь догоните!', 'Door to door. If you can catch the door!'],
  ],
  r14:[
    ['Ну кто лапал?! А. Пальцы знакомые.', 'Who touched it?! Oh. I know those prints.'],
    ['Всё, сухо. Второй рукой проверим.', 'Dry. Let’s check with the other hand.'],
    ['Свежая краска. Отпечатки вчерашние.', 'Fresh paint. Yesterday’s prints.'],
    ['Осталось покрасить «Не трогать».', 'All that’s left to paint is “Hands off”.'],
  ],
  ...queenAsides,
  ...kingAsides,
  p12:[
    ['Утюг выключен. А я чего шиплю?', 'Iron’s off. Why am I still hissing?'],
    ['Так. Клетки были до глажки.', 'It had checks before I ironed it.'],
    ['Кольчугу со стрелками?!', 'You want creases in your chain mail?!'],
    ['Глажу галстук. Шеф, не вертитесь!', 'Ironing a tie. Hold still, boss!'],
  ],
  p13:[
    ['А второе будет? Ещё щепотка?', 'Second course? Another pinch?'],
    ['На троих? Тогда по крупинке.', 'Sharing? A grain apiece, then.'],
    ['Пуд соли съели. Так и не знакомы.', 'A sack of salt later, still strangers.'],
    ['Вот он, соцпакет. С солью.', 'My benefits package. A packet of salt.'],
  ],
  p14:[
    ['Голубь, ты хоть адрес запомнил?', 'Pigeon, you got the address, right?'],
    ['Маршрут склевали. Остался поворот.', 'He ate the route. One turn left.'],
    ['Почтовый? Тогда неси меня целиком!', 'Carrier pigeon? Then carry me too!'],
    ['Навигатор требует ещё батон.', 'My GPS wants another loaf.'],
  ],
  b12:[
    ['Пузырёк по центру. Дом подвиньте.', 'Bubble’s dead centre. Move the house.'],
    ['Швы сошлись. Мы с женой — нет.', 'The seams match. My wife and I don’t.'],
    ['Ваша Светлость, это башня косая!', 'My lord, it’s your tower that leans!'],
    ['Пятый угол за счёт фирмы!', 'Fifth corner’s on the house!'],
  ],
  b13:[
    ['Вы, кажется, без чая заказывали?', 'You did say hold the tea, right?'],
    ['Вдребезги! Слава богу, только нервы.', 'Shattered! Thank heavens. Just my nerves.'],
    ['Их тут шесть было. Ещё при деде.', 'There were six. In my granddad’s day.'],
    ['А за испуг скидка будет?', 'Do I get a discount for the scare?'],
  ],
  b14:[
    ['Левый ус, ко мне! Правый, сидеть!', 'Left tip, heel! Right tip, stay!'],
    ['Граф прислал усы. Сам постеснялся.', 'The Count sent his whiskers. He’s shy.'],
    ['Граф, усы опять без поводка!', 'Your moustache is off its lead, Count!'],
    ['Усы снимаются. В рекламе бритв.', 'My whiskers got a part. In a razor ad.'],
  ],
  n12:[
    ['Ноль! Запишите, пока я в воздухе!', 'Zero! Write it down before I land!'],
    ['Я легче короны. Сир, примерите?', 'Lighter than your crown, Sire. Try me on!'],
    ['Конь лёгкий. Седло объелось.', 'Light horse. The saddle had seconds.'],
    ['Вот с этой цифрой и фоткай!', 'Quick, get a picture of THAT number!'],
  ],
  n13:[
    ['Я за ним! Присмотрите за палочкой!', 'I’ll get it! Keep an eye on my stick!'],
    ['Пломбир ускакал. Следы шоколадные.', 'It got away. Follow the fudge prints.'],
    ['Кузнец, приклепай его к палочке!', 'Blacksmith! Rivet it to the stick!'],
    ['Эскимо навынос. Сборка отдельно?!', 'Ice cream to go. Assembly’s extra?!'],
  ],
  n14:[
    ['Раз, два… Это я пока ноги считаю.', 'One, two… I’m still counting feet.'],
    ['Хвост пропустите. Он со мной!', 'Let my tail jump the queue. It’s with me!'],
    ['Шпоры снимите! Бабушка вязала!', 'Spurs off! Gran knitted this!'],
    ['Шагомер пишет «Отдайте человеку».', 'Step counter says “Give me to a human.”'],
  ],
} satisfies Record<string,Business>
