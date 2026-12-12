// Pair key is mover + departing actor. 0 opens with mover, 1 with partner.
// Each row can replace the matching optional take independently.
export const suggestions = {
  pp: {
    language: [1, 'А что тут, чёрт возьми, дают?', 'What the hell are they handing out?', 'По шее. Кто за вами?', 'The boot. Who’s next?'],
  },
  pb: {
    cheeky: [0, 'Подмену ферзя видела только муха!', 'Only a fly saw us swap queens!', 'У мухи уже миллион просмотров.', 'That fly just hit a million views.'],
  },
  nq: {
    language: [0, 'Помните мою гармонь?', 'Remember my accordion?', 'Я — нет. Ноги, сволочи, помнят!', 'I don’t. My damn feet do!'],
  },
  bb: {
    cheeky: [0, 'Тише дышите! Муж услышит.', 'Quit panting. My husband’ll hear!', 'Это он. На параллельном.', 'That’s him on the extension.'],
  },
  br: {
    language: [0, 'Зачем, блин, сверлить в два ночи?', 'Drilling at two in the damn morning?', 'Ищу, откуда этот стук.', 'Trying to track down that knocking.'],
  },
  bq: {
    language: [1, 'Кто, блин, крикнул «Выключи»?', 'Who the hell yelled “Turn it off”?', 'Вся страна. Прямой эфир.', 'The whole country. We’re live.'],
  },
  rp: {
    language: [0, 'За каждое ругательство — рубль!', 'A buck for every swear word!', 'Вот сто. Коридор, блин, длинный.', 'Here’s a hundred. Long damn hall.'],
  },
  rn: {
    language: [0, 'Ну, какое у вас желание?', 'What’s your wish?', 'Чтоб дверью, блин, не хлопали!', 'Stop slamming the damn door!'],
  },
  rr: {
    language: [1, 'Сколько вам, чёрт возьми, земли?', 'How much damn land do you need?', 'Да клочок. Где ваш дом стоит.', 'Just the bit your house is on.'],
  },
  rq: {
    cheeky: [0, 'Сколько за колыбельную?', 'How much for a lullaby?', 'Спеть — сто. Промолчать — двести.', 'Ten to sing. Twenty to keep quiet.'],
  },
  qp: {
    cheeky: [1, 'Тут чей-то ключ от номера!', 'Whose hotel key is this?', 'А шуба какого цвета?', 'What color’s the coat?'],
  },
  qb: {
    cheeky: [0, 'Почему вы шепчете «Целуй меня»?', 'Why are you whispering “Kiss me”?', 'Я уже полчаса не на работе.', 'I clocked out half an hour ago.'],
  },
  qr: {
    cheeky: [0, 'Я дома с полуночи. Ясно?', 'I got home at midnight. Got it?', 'Уже пять. Ещё семь раз соврать?', 'It’s five. Shall I fake seven more?'],
  },
  qq: {
    language: [0, 'Да сколько вас там, чёрт возьми?', 'How many of you are in there?', 'Судя по зарплате, один человек.', 'One, judging by the damn paycheck.'],
  },
  kq: {
    cheeky: [1, 'Нашли горошину? Мне уже уходить?', 'You found the pea. Do I have to go?', 'Какую горошину?', 'What pea?'],
  },
} as const
