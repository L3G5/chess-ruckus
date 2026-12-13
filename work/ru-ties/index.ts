// The last mover’s king opens (0). The other king answers (1).
// Each line runs Russian first, then English.
export const tieBits = {
  stalemate: {
    title: ['Не наследите!', 'Watch Your Step!'],
    lines: [
      [0, 'Я ж вам дорожку оставил!', 'I left you a path to the door!', 'А к дорожке как пройти?', 'Is there a path to the path?'],
      [0, 'Походите хоть немножко!', 'At least move a little!', 'Я и хожу. С ноги на ногу.', 'I am. From foot to foot.'],
      [0, 'Можно и под вами покрасить?', 'Mind if I paint under you?', 'Конечно. Я повишу.', 'Go ahead. I’ll hover.'],
      [0, 'В два слоя крепче держится.', 'Two coats hold better.', 'Да я и к первому прилип!', 'One’s holding me just fine!'],
    ],
  },
  threefold: {
    title: ['На три счёта', 'On the Count of Three'],
    lines: [
      [0, 'Пластинку заело!', 'The record’s stuck!', 'А мы-то чего дёргаемся?', 'Why are WE skipping, then?'],
      [0, 'А если стукнуть по столу?', 'What if I thump the table?', 'Пробовал. Вступают соседи.', 'Tried it. The neighbors join in.'],
      [0, 'Может, иголку переставить?', 'Shall I nudge the needle?', 'Я ж только в такт попадать начал!', 'Wait! I’m finally in step!'],
      [0, 'Давайте я её выключу.', 'I’ll switch it off.', 'А мы остановимся?', 'Will that stop us?'],
    ],
  },
  'fifty-move': {
    title: ['Юбилей', 'The Anniversary'],
    lines: [
      [0, 'Пятьдесят свечек не влезло.', 'I couldn’t fit fifty candles.', 'Тогда эту ещё сорок девять раз.', 'Forty-nine more puffs, then.'],
      [0, 'Пятьдесят ходов вместе!', 'Fifty moves together!', 'А мама нам и пяти не давала.', 'My mother gave us five.'],
      [0, 'Загадали желание?', 'Did you make a wish?', 'Да. И свечка, видно, тоже.', 'Yes. So did the candle, I see.'],
      [0, 'Кому у нас сегодня пятьдесят?', 'Who’s turning fifty today?', 'Судя по крему, торту.', 'Judging by the frosting, the cake.'],
    ],
  },
  insufficient: {
    title: ['Королевская казна', 'The Royal Treasury'],
    lines: [
      [0, 'На двоих-то хватит?', 'Enough for two?', 'Теперь уже на троих считайте.', 'Better make that three.'],
      [0, 'Вы с этой молью знакомы?', 'You know this moth?', 'У меня её родители живут.', 'Her folks live in my wallet.'],
      [0, 'Я моли за полгода должен!', 'I owe that moth six months’ pay!', 'А где ваше зимнее пальто?', 'Seen your winter coat lately?'],
      [0, 'Моль?! А деньги где?', 'A moth?! Where’s the money?', 'Так она за ними и полетела.', 'She’s gone to get it.'],
    ],
  },
} as const
