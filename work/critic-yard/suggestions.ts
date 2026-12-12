// Zero-based index in street.slap or street.mock lines. The first number is the opening speaker.
export const suggestions = [
  { id: 'keeper', index: 0, row: [0, 'Ну, сейчас получишь!', 'Here it comes!', 'Наконец-то! Третий период жду!', 'A shot! I’ve waited all game!'] },
  { id: 'keeper', index: 2, row: [0, 'Берегись!', 'Watch out!', 'В угол бей! Я красиво падаю!', 'Top corner! I do a lovely dive!'] },
  { id: 'pillow', index: 2, row: [1, 'Что бабушке скажем?', 'What do we tell Grandma?', 'Линька. Каждый год одно и то же.', 'It molts. Same time every year.'] },
  { id: 'blink', index: 2, row: [1, 'А руки-то зачем?', 'Why the hands?', 'Я своим глазам не верю.', 'I don’t trust my own eyes.'] },
  { id: 'ladushki', index: 1, row: [0, 'Я с трёх лет дерусь!', 'Been fighting since I was three!', 'А в ладушки — с двух. Видно.', 'Pat-a-cake since two, I see.'] },
  { id: 'ladushki', index: 2, row: [1, 'Ладушки, ладушки…', 'Pat-a-cake, pat-a-cake…', 'Тише! У меня тут репутация!', 'Shh! I have a reputation!'] },
  { id: 'marks', index: 2, row: [1, 'А сколько за поворот?', 'How was my turn?', 'Пять! Только не на бис!', 'Five! Please, no encore!'] },
  { id: 'bublik', index: 1, row: [1, 'А на оба глаза есть?', 'Got any for both eyes?', 'Есть. Крендель.', 'Sure. A pretzel.'] },
  { id: 'frog', index: 1, row: [0, '«Ква! Подать мне мух!»', '“Ribbit! Bring me flies!”', 'А конец-то сказки помнишь?', 'Remember how the story ends?'] },
  { id: 'drum', index: 0, row: [0, '«Бум! Иду неслышно!»', '“Boom! Light as a feather!”', 'А это я ещё на цыпочках.', 'That was me on tiptoe.'] },
  { id: 'drum', index: 1, row: [1, 'А дальше что сыграешь?', 'What will you play next?', 'Паузу. Очень длинную.', 'A rest. A very long rest.'] },
  { id: 'puppet', index: 1, row: [0, '«Молчать! Я говорю!»', '“Silence! I’m speaking!”', 'А второй рот кто закроет?', 'Who’ll hush the other mouth?'] },
  { id: 'whirligig', index: 2, row: [1, 'А головой подумать?', 'Use your head!', 'Сейчас, только поймаю!', 'Soon as I catch it!'] },
  { id: 'yawn', index: 0, row: [1, 'Ты меня передразниваешь?', 'Are you copying me?', 'А теперь вы — меня!', 'Now you’re copying me!'] },
  { id: 'yawn', index: 2, row: [1, 'В каком месте стало скучно?', 'Where did I lose you?', 'В третьем ряду. У прохода.', 'Third row. On the aisle.'] },
] as const
