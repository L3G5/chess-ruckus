import type {Business} from '../ru-quiet-lines/model'

// Spoken if selected from Moves. In a continuing game the original narrator
// still gets their numbered chapter about the scales, ice cream or rope.
export const storyAsides={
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
