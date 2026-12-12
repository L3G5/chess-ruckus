// First speaker 0 is the prankster, 1 the other pawn or queen.
// Each speaker has Russian then English. The action is shared by all three rows.
export const street = {
  slap: [
    {
      id: 'snowball',
      title: ['В снежки', 'Snowball Fight'],
      lines: [
        [0, 'В снежки! Один на один!', 'Snowball fight! One on one!', 'А у меня и есть один!', 'I only brought one!'],
        [1, 'И какой у тебя план?', 'So what’s your plan?', 'Дожить до апреля.', 'Make it to April.'],
        [1, 'А у тебя в руке что?', 'What’s that in your hand?', 'Белый флаг. Скомкался.', 'A white flag. Bit crumpled.'],
      ],
    },
    {
      id: 'string',
      title: ['На резинке', 'Mittens on a String'],
      lines: [
        [0, 'Я тебя одной левой!', 'I only need my left!', 'Правую мама не пустила?', 'Mom won’t let the right one out?'],
        [1, 'Что, руки коротки?', 'Arms a little short?', 'Да резинка прошлогодняя!', 'It’s last year’s string!'],
        [1, 'Уже сдаёшься?', 'Giving up already?', 'Нет. Беру себя в руки.', 'Just pulling myself together.'],
      ],
    },
    {
      id: 'keeper',
      title: ['В воротах', 'In Goal'],
      lines: [
        [0, 'Ну, сейчас получишь!', 'Here it comes!', 'Наконец-то! Третий период жду!', 'A shot! I’ve waited all game!'],
        [1, 'Ты куда целишься?', 'What are you aiming for?', 'Теперь? На скамейку запасных.', 'Now? A spot on the bench.'],
        [0, 'Берегись!', 'Watch out!', 'Давай влево. Справа я умею.', 'Aim left. Right’s too easy.'],
      ],
    },
    {
      id: 'rocker',
      title: ['Неваляшка', 'The Roly-Poly'],
      lines: [
        [0, 'Ты вообще падаешь?', 'Do you ever fall?', 'Только в цене. Я без коробки.', 'Only in price. No original box.'],
        [1, 'Ну что, ещё разок?', 'Want another go?', 'А где тут берег?', 'Which way’s dry land?'],
        [0, 'Где тебя выключить?', 'Where’s your off switch?', 'Папа тоже ищет.', 'Dad’s still looking for it.'],
      ],
    },
    {
      id: 'pillow',
      title: ['Бой подушками', 'Pillow Fight'],
      lines: [
        [1, 'У тебя там что, целый гусь?', 'Is there a whole goose in there?', 'Был. Вон, на юг полетел.', 'There was. It’s flying south.'],
        [0, 'Дерёмся до первого пера!', 'First feather ends the fight!', 'Всё. Спокойной ночи.', 'That’s it. Good night.'],
        [1, 'Что бабушке скажем?', 'What do we tell Grandma?', 'Линька. Каждый год одно и то же.', 'It molts. Same time every year.'],
      ],
    },
    {
      id: 'blink',
      title: ['В гляделки', 'Staring Contest'],
      lines: [
        [0, 'Кто моргнёт, тот моет посуду!', 'First to blink does the dishes!', 'Чашка. Блюдце. Сковородка!', 'Cup. Saucer. Frying pan!'],
        [0, 'Только чур не дуть!', 'No blowing, okay?', 'Это сквозняк. Закрой форточку.', 'It’s a draft. Close the window.'],
        [1, 'А руки-то зачем?', 'Why the hands?', 'Я своим глазам не верю.', 'I don’t trust my own eyes.'],
      ],
    },
    {
      id: 'ladushki',
      title: ['Ладушки', 'Pat-a-Cake'],
      lines: [
        [1, 'Кто тебя драться учит?', 'Who’s your fight coach?', 'Лидия Петровна. До полдника.', 'Miss Lida. Right before snack.'],
        [0, 'Я с трёх лет дерусь!', 'Been fighting since I was three!', 'А в ладушки — с двух. Видно.', 'Pat-a-cake since two, I see.'],
        [1, 'Ладушки, ладушки…', 'Pat-a-cake, pat-a-cake…', 'Тише! У меня тут репутация!', 'Shh! I have a reputation!'],
      ],
    },
  ],
  mock: [
    {
      id: 'marks',
      title: ['Оценки на льду', 'Skating Scores'],
      lines: [
        [0, 'За технику — два!', 'Two for skating!', 'А за технику безопасности?', 'How about skating on thin ice?'],
        [1, 'Куда двойка делась?', 'Where did my two go?', 'Испугалась. Я тоже.', 'It got scared. Me too.'],
        [1, 'А сколько за поворот?', 'How was my turn?', 'Пять! Только не на бис!', 'Five! Please, no encore!'],
      ],
    },
    {
      id: 'bublik',
      title: ['Монокль', 'The Monocle'],
      lines: [
        [0, '«Фи, простолюдины!»', '“Ugh, commoners!”', 'Не хрусти моноклем.', 'Stop chewing your monocle.'],
        [1, 'А на оба глаза есть?', 'Got any for both eyes?', 'Есть. Крендель.', 'Sure. A pretzel.'],
        [1, 'Надолго хватает такой линзы?', 'How long does that lens last?', 'А чайник уже кипит?', 'Is the kettle boiling yet?'],
      ],
    },
    {
      id: 'frog',
      title: ['Царевна-лягушка', 'The Frog Princess'],
      lines: [
        [1, 'Расколдовать тебя?', 'Shall I break the spell?', 'Ага, и опять в школу?!', 'And go back to school?!'],
        [0, '«Ква! Подать мне мух!»', '“Ribbit! Bring me flies!”', 'А конец-то сказки помнишь?', 'Remember how the story ends?'],
        [1, 'Не хочешь во дворец?', 'Don’t you want a palace?', 'Чем питаться? На окнах сетки!', 'And starve? You’ve got screens!'],
      ],
    },
    {
      id: 'drum',
      title: ['Барабанная дробь', 'Drumroll'],
      lines: [
        [0, '«Бум! Иду неслышно!»', '“Boom! Light as a feather!”', 'А это я ещё на цыпочках.', 'That was me on tiptoe.'],
        [1, 'А дальше что сыграешь?', 'What will you play next?', 'Паузу. Очень длинную.', 'A rest. A very long rest.'],
        [1, 'Кто-то стучал?', 'Did someone knock?', 'Я! Выпустите!', 'Me! Let me out!'],
      ],
    },
    {
      id: 'puppet',
      title: ['Кукольный театр', 'Puppet Show'],
      lines: [
        [1, 'Кто это мне дерзит?', 'Who’s that talking back?', 'Носок. Второй стесняется.', 'My sock. The other one’s shy.'],
        [0, '«Молчать! Я говорю!»', '“Silence! I’m speaking!”', 'А второй рот кто закроет?', 'Who’ll hush the other mouth?'],
        [0, '«Вон из моего дворца!»', '“Out of my palace!”', 'А ну марш в стирку!', 'Off to the laundry basket!'],
      ],
    },
    {
      id: 'whirligig',
      title: ['Юла', 'Spinning Top'],
      lines: [
        [1, 'В угол!', 'Go stand in the corner!', 'Я сейчас. Он мимо пролетел.', 'I will. It just went past.'],
        [0, '«Мир вертится вокруг меня!»', '“The world revolves around me!”', 'Верни как было.', 'Put it back.'],
        [1, 'А головой подумать?', 'Use your head!', 'Сейчас, только поймаю!', 'Soon as I catch it!'],
      ],
    },
    {
      id: 'yawn',
      title: ['Заразительно', 'It’s Catching'],
      lines: [
        [1, 'Ты меня передразниваешь?', 'Are you copying me?', 'А теперь вы — меня!', 'Now you’re copying me!'],
        [0, '«Всем встать! Я спать!»', '“All rise! I’m going to bed!”', 'Подвинься.', 'Move over.'],
        [1, 'В каком месте стало скучно?', 'Where did I lose you?', 'В третьем ряду. У прохода.', 'Third row. On the aisle.'],
      ],
    },
  ],
} as const
