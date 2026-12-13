import type {Business} from '../ru-quiet-lines/model'

// Spoken if selected from Moves. In a continuing game the original narrator
// still gets the recorded chapter in the right order.
export const storyAsides={
  p12:[
    ['Утюг выключил. А я чего шиплю?', 'Iron’s off. Why am I still hissing?'],
    ['Так. Клетки были до глажки.', 'It had checks before I ironed it.'],
    ['Кольчугу со стрелками?!', 'You want creases in your chain mail?!'],
    ['Погладил галстук. На начальнике.', 'Ironed the boss’s tie. On the boss.'],
  ],
  p13:[
    ['А второе будет? Ещё щепотка?', 'Second course? Another pinch?'],
    ['На троих? Тогда по крупинке.', 'Sharing? A grain apiece, then.'],
    ['Пуд соли съели. Так и не знакомы.', 'A sack of salt later, still strangers.'],
    ['Доставка за мой счёт. Я и доставил.', 'I paid for delivery. Then I did it.'],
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
    ['Уронил цену. Чашка цела.', 'Just dropped the price. Cup’s fine.'],
    ['Их тут шесть было. Ещё при деде.', 'There were six. In my granddad’s day.'],
    ['А за испуг скидка будет?', 'Do I get a discount for the scare?'],
  ],
  b14:[
    ['Левый ус, ко мне! Правый, сидеть!', 'Left tip, heel! Right tip, stay!'],
    ['А бороду мы в аренду отдали.', 'The beard’s out on loan.'],
    ['Граф, усы опять без поводка!', 'Your moustache is off its lead, Count!'],
    ['Усы снимаются. В рекламе бритв.', 'My whiskers got a part. In a razor ad.'],
  ],
  n12:[
    ['Я на весах только подпрыгну.', 'I’ll just hop on the scale. Literally.'],
    ['Тише! Я вешу меньше опилок!', 'Shh! I weigh less than sawdust!'],
    ['Конь лёгкий. Седло объелось.', 'Light horse. The saddle had seconds.'],
    ['Вот с этой цифрой и фоткай!', 'Quick, get a picture of THAT number!'],
  ],
  n13:[
    ['Я за ним! Присмотрите за палочкой!', 'I’ll get it! Keep an eye on my stick!'],
    ['Пломбир ускакал. Следы шоколадные.', 'It got away. Follow the fudge prints.'],
    ['Поймал! А где вторая перчатка?', 'Caught it! Where’s my other glove?'],
    ['Я ж просил с собой, а не отдельно!', 'I said to go. I meant WITH me!'],
  ],
  n14:[
    ['Раз, два… Это я пока ноги считаю.', 'One, two… I’m still counting feet.'],
    ['Я перепрыгнул. В очереди хвост.', 'I’m over. My tail’s next in line.'],
    ['Шпоры снимите! Бабушка вязала!', 'Spurs off! Gran knitted this!'],
    ['Шагомер пишет «Отдайте человеку».', 'Step counter says “Give me to a human.”'],
  ],
} satisfies Record<string,Business>
