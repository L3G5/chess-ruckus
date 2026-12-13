// 0 opens with the last mover, 1 with the other side’s king.
// Each line runs Russian first, then English.
export const chorusBits = {
  train: {
    check: [
      [0, 'Ваш нос уже в вагоне!', 'Your nose is on board!', 'Пусть займёт мне место!', 'Tell it to save me a seat!'],
      [1, 'А запасной выход есть?', 'Any other way out?', 'Снимите корону. Вон форточка.', 'The window. Crown off first.'],
      [0, 'Билет до мата?', 'All the way to Checkmate?', 'До шаха! Дальше я пешком.', 'To Check. I’ll walk from there.'],
      [1, 'Я ещё догоню электричку?', 'Can I still catch the train?', 'Сбавьте ход. Она сзади.', 'Slow down. It’s catching you.'],
    ],
    mate: [
      [1, 'Мат?! А кто из окна машет?', 'Checkmate?! Who’s waving?', 'Ваш чемодан. Он успел.', 'Your suitcase. It made it.'],
      [0, 'Ходов нет. Вызвать вам такси?', 'Out of moves. Need a cab?', 'Да. Вон до той скамейки.', 'Yes. As far as that bench.'],
      [1, 'А у меня билет туда-обратно!', 'But I paid for a return ticket!', 'Обратно только сдача.', 'Only your change comes back.'],
      [0, 'Конечная. Ничего не забыли?', 'Last stop. Forget anything?', 'Царство. Вон, на полке.', 'My kingdom. Top rack.'],
    ],
  },
  water: {
    check: [
      [0, 'Это вы по трубам стучите?', 'You banging on the pipes?', 'Отвечаю на шах. Зубами.', 'Tapping my reply. With my teeth.'],
      [1, 'Кран до упора крутить?!', 'Turn it all the way?!', 'До визга и чуть назад.', 'Till it squeaks. Back a hair.'],
      [0, 'Видели, как мыло ускользнуло?', 'See how the soap got away?', 'Тише! Я учусь.', 'Shh! I’m taking notes.'],
      [1, 'Меня сквозь пену видно?!', 'You can see through the suds?!', 'Вас сквозь стены слышно!', 'I can hear you through walls!'],
    ],
    mate: [
      [0, 'Горячей воды хватило?', 'Was there enough hot water?', 'Да. Правое ухо помыл.', 'Oh yes. My right ear’s clean.'],
      [1, 'Куда делся мой запасной ход?', 'What happened to my backup move?', 'В трубу ушёл. Слышали «бульк»?', 'Down the drain. Hear that glug?'],
      [0, 'Мат! Кто там у вас рыдает?', 'Checkmate! Who’s sobbing?', 'Трубы. Я им рассказал.', 'The pipes. I told them.'],
      [1, 'Мат. Верните хоть утёнка!', 'I lost. Can I have my duck back?', 'Не хочет. У нас теплее.', 'He won’t go. It’s warmer here.'],
    ],
  },
  school: {
    check: [
      [1, 'А можно выйти?', 'May I step out?', 'Из-под шаха — пожалуйста!', 'Out of check? Be my guest!'],
      [0, 'К доске! Вам шах!', 'Check! Up to the board!', 'Я на ней с утра стою!', 'I’ve been on it all morning!'],
      [1, 'У меня освобождение!', 'I’ve got a doctor’s note!', 'От физкультуры. Думать можно.', 'For gym. You can still think.'],
      [0, 'Шах! Руку выше, пожалуйста!', 'Check! Raise that hand higher!', 'Не могу! Я с неё читаю!', 'I can’t! I’m reading off it!'],
    ],
    mate: [
      [1, 'Мат?! Звонок же был!', 'Mate?! But the bell rang!', 'А доску кто мыть будет?', 'Who’s gonna scrub the board?'],
      [1, 'Я ж у отличника списал!', 'I copied the smart kid!', 'У него другой вариант.', 'He had a different test.'],
      [0, 'Пятёрка за мат?!', 'An A for getting checkmated?!', 'За почерк. Видите, какая «М»?', 'Penmanship. See that fancy C?'],
      [0, 'Мат. Запишем в дневник.', 'This goes on your report card.', 'Карандашом, пожалуйста.', 'In pencil, please.'],
    ],
  },
  photo: {
    check: [
      [0, 'Шах! Что ж вы так дрожите?', 'Check! Why all the shaking?', 'Чтоб шах не получился!', 'So the check comes out blurry!'],
      [1, 'Нам уже можно шевелиться?', 'Can we move yet?', 'Теперь даже нужно. Шах!', 'Now you have to. Check!'],
      [0, 'Скажите «сыр»!', 'Say cheese!', 'Мне с дырками. Вдруг пролезу.', 'Swiss. More ways out.'],
      [1, 'Я знаю, как уйти от шаха!', 'I can get out of check!', 'А штатив зачем двигаете?!', 'Why are you moving the tripod?!'],
    ],
    mate: [
      [1, 'Я хоть на фото вышел?', 'Did I get out of check?', 'На фото — да. Из шаха — нет.', 'No, just out of focus.'],
      [0, 'Мат. Снимок в рамочку?', 'Checkmate. Shall we frame it?', 'И лицом к стене.', 'Facing the wall, please.'],
      [1, 'Только маме ни слова про мат!', 'Don’t let Mom see that photo!', 'Она и снимала!', 'Who do you think took it?'],
      [0, 'В газету дать снимок с ушами?', 'Bunny ears in the paper?', 'Да! Вдруг не узнают.', 'Yes! No one will know it’s me!'],
    ],
  },
  pancake: {
    check: [
      [1, 'Шах! Чем мне прикрыться?', 'Check! Can I get some cover?', 'Сковородкой! За ручку! За ручку!', 'The pan! Grab the HANDLE!'],
      [0, 'Шах. Что ж вы молчите?', 'Check. No answer?', 'С полным ртом нельзя!', 'Not with my mouth full!'],
      [1, 'Сколько у меня на ход?', 'How long do I have to move?', 'Пока края не отклеятся!', 'Till the edges start to peel!'],
      [0, 'Подсказать на ушко?', 'Mind if I whisper a hint?', 'В другое. Тут варенье.', 'Other ear. This one’s got jam.'],
    ],
    mate: [
      [0, 'Вам ещё парочку?', 'Room for two more?', 'Потолка не хватит.', 'We’d need a bigger ceiling.'],
      [1, 'Мат. Сколько я должен?', 'Game over. What do I owe?', 'За еду ничего. За побелку…', 'Food’s free. The paint job…'],
      [0, 'Мат. Кому верхний?', 'Checkmate. Who gets the top one?', 'Кто первый дотянется!', 'First one to reach it!'],
      [1, 'А сметана тоже сверху?', 'Sour cream on top too?', 'Уже летит! Зажмурьтесь!', 'It’s in the air! Eyes shut!'],
    ],
  },
} as const
