// First letter captures the second. In a row, 0 gives the mover the first line,
// 1 gives it to the departing piece. Each speaker gets Russian then English.
export const interludes = {
  pp: {
    title: ['Я за вами', 'Next in line'],
    lines: [
      [1, 'Вы же за мной занимали!', 'You said you were after me!', 'За вами. Не за колбасой же.', 'I am. I’m not here for sausages.'],
      [0, 'Тут ферзей дают?', 'Are they giving out queens?', 'Кончились. По пешке в одни руки.', 'All gone. One pawn per customer now.'],
      [1, 'Подержите мне место, я мигом!', 'Hold my spot? I’ll be right back!', 'Держу. Обеими руками. Не отдам.', 'Got it. Both hands. It’s mine now.'],
    ],
  },
  pn: {
    title: ['Шапку надень!', 'Cover those ears!'],
    lines: [
      [1, 'Я ж в этой шапке ничего не вижу!', 'I can’t see a thing in this hat!', 'А вы как хотели играть вслепую?', 'First time playing blindfold chess?'],
      [0, 'Зачем ушанку на глаза?', 'Why pull it down so low?', 'У меня тут долги в каждом доме.', 'I owe this whole street money.'],
      [1, 'Да она мне до хвоста!', 'It comes all the way down to my tail!', 'Отлично. На шарфе сэкономим.', 'Good. Saves us buying a scarf.'],
    ],
  },
  pb: {
    title: ['Из мухи слон', 'A tiny scoop'],
    lines: [
      [0, 'Да там муха пролетела!', 'It was one little fly!', 'Уже две. И под ручку.', 'Two now. Arm in arm.'],
      [0, 'Всего-то два слова. «Да» и «нет».', 'Just two words. Yes and no.', 'И новость, и опровержение!', 'A scoop AND a retraction!'],
      [0, 'Муху-то отпустить?', 'Can I let the fly go now?', 'Приберегите. Завтра ещё слон нужен.', 'No! I need a swarm by press time.'],
    ],
  },
  pr: {
    title: ['Субботник', 'Spring cleaning'],
    lines: [
      [1, 'Надо было только пыль смахнуть!', 'You were only meant to dust!', 'А вы на ней держались.', 'It was holding you up.'],
      [0, 'Всё. Во дворе теперь чисто.', 'There. The whole yard’s clean.', 'Хоть адрес оставьте!', 'At least leave us our address!'],
      [1, 'А дом-то где?', 'Where’s the building?', 'В совке. Берите за ручку.', 'In the dustpan. Lift by the handle.'],
    ],
  },
  pq: {
    title: ['Передайте кабачок', 'Pass the zucchini'],
    lines: [
      [1, 'Я вообще-то люблю цветы!', 'I prefer flowers, actually!', 'На нём и были. В июне.', 'It had flowers. In June.'],
      [0, 'Вам от мамы кабачок.', 'My mom sent you a zucchini.', 'Передай ей мой. Он в багажнике.', 'Give her mine. It’s in the trunk.'],
      [0, 'А кому бы второй пристроить?', 'Who can I give the other one to?', 'Видишь того, что кричал «Бис»?', 'See the man who yelled “Encore”?'],
    ],
  },
  np: {
    title: ['Первый блин', 'The first pancake'],
    lines: [
      [1, 'А начинка где?', 'Where’s the filling?', 'О! Уже разговаривает.', 'Oh! It can talk.'],
      [0, 'Ну как вам моя подача?', 'How’s my delivery?', 'А следующий можно самовывозом?', 'Can I pick the next one up myself?'],
      [0, 'С чем вам блинчик?', 'What would you like on yours?', 'С инструкцией. Как его снять?', 'Instructions. How do I get it off?'],
    ],
  },
  nn: {
    title: ['Ложкари', 'Playing the spoons'],
    lines: [
      [1, 'А на вилках сыграешь?', 'Can you do that with forks?', 'Я же конь! Это мой коронный номер.', 'I’m a knight! Forks are my specialty.'],
      [0, 'Давно вы на ложках играете?', 'Been playing the spoons long?', 'С тех пор как обед заказали. Третий час.', 'Since we ordered lunch. Two hours ago.'],
      [1, 'Почему на деревянных?', 'Why wooden spoons?', 'От серебряных повар просыпается.', 'The silver ones wake the cook.'],
    ],
  },
  nb: {
    title: ['С лёгким паром!', 'Steam room secrets'],
    lines: [
      [1, 'Мне бы пару слов о вашей свадьбе…', 'Let’s clear the air about the wedding.', 'Пару? С удовольствием!', 'But I just got the steam going!'],
      [0, 'Может, ещё веничком пройтись?', 'Another go with the twigs?', 'Оставьте нас с веником. Он всё видел.', 'Leave us alone. Those twigs saw it all.'],
      [1, 'Ну и пар! Ничего не видно!', 'Too much steam! I can’t see!', 'Хоть раз уйдёшь без новостей.', 'No gossip to take home for once!'],
    ],
  },
  nr: {
    title: ['Чай на перроне', 'Platform tea'],
    lines: [
      [0, 'Я на минутку, за чаем!', 'Hold the train! I’m getting tea!', 'Так мы того и ждали.', 'That’s our signal to leave.'],
      [1, 'А подстаканник кто вернёт?', 'How do I get my cup holder back?', 'Догоню. Я верхом.', 'I’ll catch up. I’m on horseback.'],
      [0, 'Что, и ложечкой звякнуть нельзя?', 'One little clink of a teaspoon…', 'А у нас поезд на этом и ходит.', 'That’s what powers the whole train.'],
    ],
  },
  nq: {
    title: ['Танец маленьких лебедей', 'Dance of the Little Swans'],
    lines: [
      [1, 'Я вообще-то умирающий лебедь!', 'I’m meant to be a dying swan!', 'А под гармонь, гляжу, ожили!', 'My accordion brought you back!'],
      [0, 'Ещё куплет, сударыня?', 'Another verse, madam?', 'Я уже вприсядку на пуантах!', 'I’m doing a jig on tiptoe!'],
      [1, 'У вас лебеди на свадьбах пляшут?', 'Your swans dance at weddings?', 'А чем им за озеро платить?', 'How else can they afford the lake?'],
    ],
  },
  bp: {
    title: ['У подъезда', 'The gossip bench'],
    lines: [
      [1, 'За семечки всё расскажете?', 'You’ll talk for sunflower seeds?', 'За два кулька даже промолчу.', 'For two bags I’ll even shut up.'],
      [0, 'Тут раньше проходные пешки были.', 'We used to get passed pawns here.', 'А потом вы лавочку поставили.', 'Now they all stop at your bench.'],
      [1, 'Вы все ходы записываете?', 'Do you write down every move?', 'Только кто к кому и во сколько.', 'Just who visits whom and at what hour.'],
    ],
  },
  bn: {
    title: ['Тихая охота', 'Mushroom season'],
    lines: [
      [0, 'А вас точно можно есть?', 'Are you sure you’re edible?', 'Сперва съедят, потом спрашивают.', 'Eat first, ask later. Typical.'],
      [1, 'Главное, грибницу не повредите!', 'Mind the mushroom patch!', 'Конечно. Пусть ещё пони растут.', 'Of course. We want more ponies.'],
      [1, 'Только не выдавайте грибное место!', 'Don’t tell a soul where you found me!', 'А в газету можно?', 'Can I tell the paper?'],
    ],
  },
  bb: {
    title: ['Испорченный телефон', 'Telephone'],
    lines: [
      [1, 'Я передаю слово в слово!', 'Your exact words, I swear!', 'А где в слове «шах» вы нашли свадьбу?', 'How did “check” become “wedding”?'],
      [0, 'Алло, вы одни?', 'Hello? Are you alone?', 'Да. Ну, и хор.', 'Yes. Well, and the choir.'],
      [0, 'Жалуетесь на слух?', 'Still hearing things?', 'Третий день один и тот же.', 'The same rumor for three days.'],
    ],
  },
  br: {
    title: ['Соседи сверху', 'The upstairs neighbors'],
    lines: [
      [0, 'Что у вас там в три ночи упало?', 'What dropped at three in the morning?', 'Цены на квартиры под нами.', 'The rent on the flats below us.'],
      [0, 'Тише! Мне соседей не слышно!', 'Quiet! I can’t hear the neighbors!', 'Которые слева? Они помирились.', 'Next door? They made up.'],
      [1, 'Хватит стучать в потолок!', 'Stop banging on the ceiling!', 'А как у вас песню заказать?', 'How else do we request a song?'],
    ],
  },
  bq: {
    title: ['По заявкам', 'By popular request'],
    lines: [
      [1, 'Вы меня хорошо слышите?', 'Can you hear me clearly?', 'Прекрасно. На всех станциях.', 'Perfectly. On every station.'],
      [0, 'А новости когда?', 'When’s the news on?', 'В третьем куплете. Король сбежал.', 'Verse three. The king’s fled.'],
      [1, 'Вам не нравится моя песня?', 'Don’t you like my song?', 'Очень нравится. А фамилию можно на бис?', 'I do. Could you sing his last name again?'],
    ],
  },
  rp: {
    title: ['Бахилы', 'Shoe covers'],
    lines: [
      [1, 'Зачем мне две бахилы?', 'Why do I need two shoe covers?', 'Одна вам, вторая сменщику.', 'One for you, one for the next shift.'],
      [0, 'Медленнее! Пол только что вымыт!', 'Slow down! I just mopped!', 'А вы наклон выключите!', 'Then switch off the slope!'],
      [1, 'А где у вас выход?', 'Which way’s the exit?', 'Смотря куда вас занесёт.', 'Depends which way you skid.'],
    ],
  },
  rn: {
    title: ['На счастье', 'For good luck'],
    lines: [
      [1, 'Над дверью вешают одну подкову!', 'You only hang one horseshoe!', 'А так за раз все четыре.', 'This way we get all four at once.'],
      [0, 'Ну, счастье в дом пошло?', 'Any luck coming in yet?', 'Погоди, я ещё в дверях торчу.', 'Hang on, I’m stuck in the doorway.'],
      [1, 'Ну как, вам уже повезло?', 'Have I brought you good luck yet?', 'Да. Люстра цела.', 'Yes. You missed the chandelier.'],
    ],
  },
  rb: {
    title: ['По зебре', 'Zebra crossing'],
    lines: [
      [0, 'Вы опять наискосок!', 'You’re crossing at an angle again!', 'А вы зебру поверните.', 'Then turn the stripes.'],
      [1, 'А по диагонали у вас можно?', 'May I cross diagonally anywhere?', 'Можно. На той стороне.', 'Yes. On the other side.'],
      [0, 'Вы красный видели?', 'Didn’t you see the red light?', 'А это по белым или по чёрным?', 'Is red a light square or a dark one?'],
    ],
  },
  rr: {
    title: ['На меже', 'The garden fence'],
    lines: [
      [1, 'На сколько вы забор перенесли?', 'How far did you move that fence?', 'На одну картошку. Вдоль.', 'One potato. Lengthwise.'],
      [0, 'Чей забор по документам?', 'Who owns this fence on paper?', 'Как красить — ваш. Как в тенёк — наш.', 'You paint it. We get the shade.'],
      [1, 'Да тут же всего сантиметр!', 'It’s only half an inch!', 'А в высоту девять этажей.', 'Nine stories high.'],
    ],
  },
  rq: {
    title: ['Тихий час', 'Nap time'],
    lines: [
      [1, 'Кто там так скверно подпевает?', 'Who’s singing along so horribly?', 'Ему два месяца.', 'He’s two months old.'],
      [0, 'Оркестр хоть на ночь распустите!', 'Let the orchestra sleep!', 'Оркестр спит. Это я на цыпочках.', 'They’re asleep. That’s me tiptoeing.'],
      [1, 'Ну как вам моя колыбельная?', 'How was my lullaby?', 'Второй час спит. Я про весь дом.', 'Out cold for an hour. The whole block.'],
    ],
  },
  qp: {
    title: ['Гардероб', 'Coat check'],
    lines: [
      [1, 'Вы же в одной шубе пришли!', 'You came in wearing one coat!', 'Остальные мне бросили вместо роз.', 'They threw the rest instead of roses.'],
      [0, 'А где горжетка, душечка?', 'Where’s my fur stole, sweetheart?', 'Если она дышит, то это я!', 'If it’s breathing, that’s me!'],
      [1, 'Все шубы сразу наденете?', 'You’ll wear all the coats at once?', 'А ты предлагаешь мне дважды уходить?', 'You expect me to make two exits?'],
    ],
  },
  qn: {
    title: ['Карусель', 'The carousel'],
    lines: [
      [0, 'Мы же договаривались до дома!', 'You promised me a ride home!', 'Машите! Вон опять ваши окна!', 'Wave! There’s your house again!'],
      [1, 'А где же мой всадник?', 'Where’s my rider?', 'На первом круге стал зрителем.', 'Joined the audience on the first turn.'],
      [0, 'Ну что, ещё кружок?', 'Fancy another round?', 'Мне бы кружку. С квасом.', 'Please. I’ve been thirsty for hours.'],
    ],
  },
  qb: {
    title: ['Суфлёр', 'The prompter'],
    lines: [
      [1, 'Я же вам подсказываю!', 'I’m just feeding you your lines!', 'Ты уже и кланяешься за меня.', 'You’re taking my bows too.'],
      [0, 'Там правда такая длинная пауза?', 'Is the pause really that long?', 'Тсс! В первом ряду объясняются.', 'Shh! A proposal in the front row.'],
      [1, 'Где же моё имя на афише?', 'Where’s my name on the poster?', 'Подскажи, как тебя зовут?', 'Psst. What’s your name again?'],
    ],
  },
  qr: {
    title: ['Часы с кукушкой', 'The cuckoo clock'],
    lines: [
      [0, 'Где ваша примадонна?', 'Where’s your leading lady?', 'Кукушка? Съехала.', 'The cuckoo? Quit. Hated the hours.'],
      [1, 'Мы же только что куковали!', 'We just did the cuckoo bit!', 'Это называется «бис», деточка.', 'It’s called an encore, dear.'],
      [0, 'Что ж так скупо? Всего два «ку»?', 'Is that all? Just two cuckoos?', 'Дальше по ночному тарифу.', 'After two we charge overtime.'],
    ],
  },
  qq: {
    title: ['Матрёшка', 'Nesting dolls'],
    lines: [
      [1, 'Что значит «маленькая роль»?', 'What do you mean, a small part?', 'Примерь. Велика — внутри ещё одна.', 'Try it. Too big? There’s one inside.'],
      [0, 'Хор уже приехал?', 'Has the choir arrived?', 'Тише. У меня внутри распеваются.', 'Shh. They’re warming up in here.'],
      [0, 'Куколка, ты там одна?', 'Are you alone in there, doll?', 'Секундочку. Я спрошу у себя.', 'One moment. Let me ask myself.'],
    ],
  },
  kp: {
    title: ['Верхняя полка', 'The top bunk'],
    lines: [
      [1, 'Вы же обещали повышение!', 'You promised me a promotion!', 'Вы уже у потолка. Куда ещё?', 'You’ve hit the ceiling. What’s left?'],
      [0, 'На какой станции вас разбудить?', 'Which stop do we wake you at?', 'Где пешки в ферзи пересаживаются.', 'Where pawns change for queens.'],
      [1, 'А почему это вам нижнюю?', 'Why do you get the lower bunk?', 'Падать недалеко. Мы замеряли.', 'Shorter fall. We measured.'],
    ],
  },
  kn: {
    title: ['Конный памятник', 'The bronze horse'],
    lines: [
      [0, 'Мы будем на коне!', 'We shall sit astride a horse!', 'А вон те голуби на ком?', 'And who will the pigeons sit on?'],
      [0, 'А вы в бронзе хороши!', 'You look splendid in bronze!', 'Вы меня в овсе не видали!', 'Wait till you see me in oats!'],
      [0, 'Памятник простоит века!', 'It’ll stand for centuries!', 'Постойте. У меня договор на два часа.', 'Hang on. I signed up for two hours.'],
    ],
  },
  kb: {
    title: ['Антенна', 'Rabbit ears'],
    lines: [
      [0, 'Вас хорошо ловят во дворце?', 'Can they pick you up at the palace?', 'Пусть присылают машину.', 'Tell them to send a car.'],
      [1, 'Государь, у меня вас двое!', 'Your Majesty, I see two of you!', 'Мы же так и говорим. «Мы».', 'That’s the royal we.'],
      [1, 'Можно руки опустить?', 'May I put my arms down?', 'Погодите. Мы как раз вошли в кадр.', 'Wait. We’ve just come on screen.'],
    ],
  },
  kr: {
    title: ['Репка', 'The giant turnip'],
    lines: [
      [0, 'Где бабка? Где внучка?', 'Get Granny! She’ll help us pull!', 'Обе на третьем этаже. Не трясите!', 'She’s on my third floor. Don’t shake!'],
      [1, 'Вы тут что весной посадили?', 'What did you plant here in spring?', 'Одного сторожа. С будкой.', 'One guard. In his little hut.'],
      [1, 'А обратно кто сажать будет?', 'Who’s going to plant me again?', 'А вы разве не на один сезон?', 'We thought you were an annual.'],
    ],
  },
  kq: {
    title: ['На горошине', 'The royal pea'],
    lines: [
      [0, 'Что вам мешало спать?', 'What kept you awake?', 'Сорок матрасов. Я боюсь высоты.', 'Forty mattresses. I hate heights.'],
      [1, 'Я из-за вас глаз не сомкнула!', 'I didn’t sleep a wink!', 'Мы тоже. Караулили горошину.', 'Neither did we. We were guarding the pea.'],
      [0, 'Всего одна горошина!', 'It was one little pea!', 'А вы её из супа хоть вынули?', 'Did you take it out of the soup?'],
    ],
  },
} as const
