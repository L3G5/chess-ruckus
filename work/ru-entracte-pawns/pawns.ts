import type {Exchange} from '../russian-comedy/dialogue'

// Share the first exchange. Then play the court and festival, medieval or modern version.
export const pawns={
  pp:[
    [0,'Сыграем до трёх побед?','Best of five, then?','Тебе и воскресенье надо?','You want Sunday too?'],
    [0,'А где тут антракт?','Where’s the intermission?','На сгибе. Всё, кончился.','On the fold. There, it’s over.'],
    [0,'Меня петух на заре разбудит?','Will the rooster wake me up?','Ты его. Ему-то спать можно.','You wake him. HE gets to sleep.'],
    [1,'Гляди, у них тут акция!','Look, they’ve got a special!','Две смены по цене одной?!','Two shifts for the price of one?'],
  ],
  pn:[
    [0,'Вам сахар в чай?','Sugar in your tea?','Зачем же портить сахар?','Why ruin good sugar?'],
    [1,'Я же только понюхать!','I only took a sniff!','А теперь чихни. Над ладонью.','Now sneeze. Into my hand.'],
    [0,'Передайте коню.','Give this to your horse.','Передам, что вкусно.','I’ll tell him it was lovely.'],
    [0,'А как же счётчик калорий?','What about your calorie app?','С пола не считается!','Floor food doesn’t count!'],
  ],
  pb:[
    [0,'А вы с боем?','Do you chime twice?','Бим! «Бом» на обратном пути!','Ding! Dong’s on the way down!'],
    [0,'Как вас объявить?','How should I introduce you?','Секунду… Голос свыше!','One sec… A voice from above!'],
    [0,'Врата рая заперты!','The pearly gates are locked!','Ещё оборот. Я постучу.','One more turn. I’ll knock.'],
    [1,'Кто тут раздаёт интернет?','Who’s got a hotspot?','Сейчас поднимем… Вот, вы!','Up you go… You do now!'],
  ],
  pr:[
    [1,'До этой метки вход бесплатный!','Under this line, kids go free!','Всё! Больше кашу не ем!','That’s it! No more porridge!'],
    [0,'Мне уже можно без взрослых?','Can I go in without a grown-up?','Можно. Возьмёшь меня за ручку?','Yes. Will you hold my hand?'],
    [1,'Беру в дозор. Врага видно?','You’re on watch. See the enemy?','Вижу. Лежит.','Yes. Flat on the ground.'],
    [1,'У вас в анкете метр девяносто!','It says six foot three here!','Ловите момент!','Quick, measure me NOW!'],
  ],
  pq:[
    [0,'В полный рост не влезаете.','I can’t fit you in the frame.','А если вот так?','How about this way?'],
    [0,'Улыбнитесь, птичка!','Smile, little birdie!','Её Величество Птичка!','HER MAJESTY the Birdie!'],
    [1,'Портрет для принца?','A portrait for the prince?','Для монеты. На ребро, прошу!','For a coin. On edge, please!'],
    [0,'За вами виден король.','The king’s right behind you.','Вот я и прошу размыть фон!','I know. Blur the background!'],
  ],
  np:[
    [0,'Земля, как слышно?','Ground, do you read me?','Я не земля! Я встаю!','I’m not the ground! Help me up!'],
    [0,'Кого отгоняешь?','What are you swatting?','Комары нынче с лошадь!','Mosquitoes the size of a horse!'],
    [1,'А факелы-то погасли!','My torches went out!','Попроси дракона чихнуть.','Get the dragon to sneeze.'],
    [1,'Вы учились на тренажёре?!','Did you train on a simulator?!','Да. Там вы сами встаёте.','Yep. You pop back up in there.'],
  ],
  nn:[
    [1,'А как понять, где низ?','Which way’s down again?','Плюнь. Стой, дай отойду!','Spit. Wait, let me move!'],
    [0,'У тебя подковы новые?','Are those new horseshoes?','А ты откуда… Ой!','How can you see… Oh!'],
    [0,'Велели шлемы вверх бросать!','They said to toss our helmets!','А снимать не велели!','Nobody said to take them off!'],
    [0,'А что там в ролике дальше?','What’s next in the tutorial?','Реклама. Ещё пять секунд!','An ad. Five more seconds!'],
  ],
  nb:[
    [0,'Ну как, вкусная вода?','How’s the water taste?','Глазами не распробуешь!','I can’t taste it with my eyes!'],
    [1,'Ливень кончился?','Is the downpour over?','Стой на месте. Ещё хвост!','Stay put. My tail’s next!'],
    [0,'Вы же молились о дожде!','You prayed for rain!','Над полем! Не надо мной!','On the crops! Not on me!'],
    [1,'Местами пройдут дожди…','Expect scattered showers…','Где вы ещё будете стоять?','Where else will you be standing?'],
  ],
  nr:[
    [1,'Кому мы так кланяемся?','Who are we bowing to?','Я ключи ищу. А вы?','I’m looking for my keys. You?'],
    [0,'Что там суфлёр шепчет?','What’s the prompter whispering?','Слезьте с меня оба!','Get OFF me, both of you!'],
    [1,'За проезд два гроша!','Two coppers to ride through!','А если я проползу?','How much to crawl?'],
    [0,'Что там фитнес-браслет пишет?','What’s your fitness tracker say?','Вы уже час не двигаетесь.','You haven’t moved in an hour.'],
  ],
  nq:[
    [1,'Кто за мной так топает?','Who’s stomping behind me?','Разуйтесь. Послушаем.','Shoes off. Let’s listen.'],
    [1,'Где же мой кучер?','Where’s my coachman?','На вас поставил. Не подведите!','He bet on you. Keep running!'],
    [0,'Кому обещана ваша рука?','Who gets your hand in marriage?','Тому, кто за ногами поспеет!','Whoever keeps up with my feet!'],
    [1,'Почему я за вами бегу?','Why am I running after you?','Вы же на меня подписались.','You hit Follow.'],
  ],
} as const satisfies Record<string, readonly [Exchange,Exchange,Exchange,Exchange]>
