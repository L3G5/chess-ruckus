import type { Page } from '../ru-pair-lines/first'

export const house = {
  bq:[
    [0,'Можно личный вопрос?','One personal question?','Можно. Сколько вы получаете?','Sure. How much do you make?'],
    [0,'Кто ваш кумир?','Who’s your idol?','Есть зеркало? Покажу.','Got a mirror? I’ll show you.'],
    [1,'У вас есть слух?','Got an ear for music?','Есть один. Но он про вас.','For gossip. Want to hear yours?'],
    [0,'Что вас связывает с графом?','What’s between you and the count?','А вас с графиней?','And you and the countess?'],
    [1,'Вы бывали на исповеди?','Ever been to confession?','С этой стороны — впервые.','First time on this side.'],
    [0,'У нас прямой эфир.','We’re live on air.','А у меня ваша переписка.','I’ve got your private messages.'],
  ],
  rn:[
    [0,'Чтоб ровно, как по линейке!','Straight as a ruler!','А у меня складная.','Mine folds.'],
    [0,'Ну-ка, пройдите по прямой.','Walk in a straight line.','А поворот куда девать?','What do I do with the bend?'],
    [1,'А можно срезать угол?','Can I cut a corner?','У вас он и так один.','It’s the only one you’ve got.'],
    [0,'Сколько рюмок?','How many shots?','Две прямо, одну налево.','Two straight. One to the left.'],
    [0,'В замок прямо по мосту.','Straight across the bridge.','На третьем шаге там ров!','Step three puts me in the moat!'],
    [0,'Это что за маршрут?','What kind of route is that?','Навигатор тоже выпил.','The GPS had a few too.'],
  ],
  rb:[
    [0,'На вас жалуются соседи!','The neighbours are complaining!','Тише! Они ещё спят.','Shh! They’re still asleep.'],
    [0,'Я попрошу тишины!','Can we have some quiet?!','А можно потише попросить?','Could you ask more quietly?'],
    [0,'Что это за шорох?!','What’s that rustling?!','Это я моргаю.','That’s me blinking.'],
    [1,'А гром в спектакле настоящий?','Is that real thunder in the play?','Нет! Это я!','No! That’s me!'],
    [0,'Кто там бьёт в колокол?!','Who’s ringing that bell?!','Он сам. От вашего голоса.','It’s your voice setting it off.'],
    [0,'У нас идёт запись!','We’re recording!','Вот и будильник на утро.','There’s my new alarm tone.'],
  ],
  rq:[
    [0,'В ложе одно место.','Just one seat in the royal box.','Сажайте величество. Я постою.','My Majesty can sit. I’ll stand.'],
    [1,'А где сядут мои поклонники?','Where will my fans sit?','Здесь же. По очереди.','Right here. In shifts.'],
    [0,'Кто за вами?','Who’s behind you?','Обычно весь зал.','The whole house, usually.'],
    [1,'А сколько король будет сидеть?','How long can the king sit?','А что он натворил?','Depends what he’s in for.'],
    [1,'А почему трон такой маленький?','Why is the throne so tiny?','Казну пустили на памятник.','We spent it all on the statue.'],
    [1,'Мне обещали место в совете!','I was promised a seat on the board!','Садитесь. Советуйте.','Sit down. Make a move.'],
  ],
  qb:[
    [0,'Ну как, в ноту?','Did I hit the note?','В меня. Два раза.','You hit me. Twice.'],
    [1,'Можно я спущусь?','Can I come down now?','На полтона.','One semitone.'],
    [1,'У меня всё дрожит!','I’m shaking all over!','Так. С вибрато разобрались.','Good. That’s vibrato sorted.'],
    [0,'Кто у нас первая скрипка?','Who’s playing first fiddle?','Пока я. Если не лопну.','Me. Till I snap.'],
    [1,'А мне зачем на колокольню?','Why send me up the bell tower?','Звонарь сказал, вы чище.','You ring truer than the bell.'],
    [0,'У вас телефон звонит!','Your phone’s ringing!','Это я. Телефон в гримёрке.','That’s me. My phone’s backstage.'],
  ],
  qr:[
    [0,'Сядьте! Балкону не видно!','Sit down! The balcony can’t see!','Я и есть балкон!','I AM the balcony!'],
    [0,'Пониже. Ещё пониже.','Lower. A little lower.','Дальше только подвал.','Next stop, the cellar.'],
    [1,'Это же несущая стена!','It’s a load-bearing wall!','Так унесите её!','Then let it take a load off!'],
    [1,'Вы меня на танец?','Are you asking me to dance?','Только на поклон.','Just the bow.'],
    [0,'Башни, ниц!','Towers, on your knees!','Вместе с дозорными?','With the guards still on top?'],
    [1,'Лифт сломался.','The lift’s out of order.','Опускайте весь этаж!','Lower the whole floor!'],
  ],
} as const satisfies Record<string,Page>

export const royal = {
  kp:[
    [0,'Прикрой меня!','Cover me!','А корону кто прикроет?','Who’s covering the crown?'],
    [0,'Ни слова, что я тут!','Don’t tell them I’m here!','А про вторую голову что сказать?','How do I explain the second head?'],
    [1,'А ваша ширма где?','Where’s your folding screen?','За тобой прячется.','Hiding behind you.'],
    [1,'От кого прячемся?','Who are we hiding from?','От художника. Я хочу моргнуть!','The painter. I need to blink!'],
    [0,'Спрячь от сборщика податей!','Hide me from the tax collector!','Вы же сами его прислали!','You’re the one who sent him!'],
    [0,'Прикрой от отдела кадров!','Hide me from HR!','Я из отдела кадров.','I’m from HR.'],
  ],
  kn:[
    [1,'До какой остановки?','Which stop, Sire?','До земли, пожалуйста!','The ground, please!'],
    [1,'В добрый путь, Ваше Высочество!','Bon voyage, Your Highness!','Величество мы! Величество!','Majesty! I said MAJESTY!'],
    [0,'Это вы так подвозите?!','What kind of ride is this?!','Вы просили подбросить.','You asked for a lift.'],
    [0,'Кто поднимет за нас кубок?','Who’ll raise a cup to us?','Ой! Так надо было кубок?','Oh! You meant the cup?'],
    [0,'А седло у вас есть?','Do you have a saddle?','Да. Вы над ним пролетели.','Yes. You just flew over it.'],
    [1,'Шеф, вас снять в полёте?','Boss, can I get you on camera?','Снимите меня с потолка!','Get me off the ceiling!'],
  ],
  kb:[
    [0,'Умеете хранить тайны?','Can you keep a secret?','До весны. В прохладном месте.','Till spring. Store in a cool place.'],
    [0,'Зачем вам ещё один секрет?','Why do you need one more secret?','До горлышка не хватает.','To fill it up to the brim.'],
    [1,'А прошлогодние тайны куда?','Where do last year’s secrets go?','В мемуары.','In my memoirs.'],
    [0,'Только супруге ни слова!','Not a word to my wife!','А банка-то её.','It’s her jar.'],
    [1,'Где хранить тайны короны?','Where do we keep state secrets?','В казне. Там места полно.','The treasury. Plenty of room.'],
    [0,'Резервную копию сделали?','Did you make a backup?','Две. По пол-литра.','Two. A pint each.'],
  ],
  kr:[
    [0,'Меня точно не видно?','Are you sure they can’t see me?','А машете вы кому?','Who are you waving at, then?'],
    [1,'Снимите корону!','Take your crown off!','У нас это зовётся отречением!','We call that abdication!'],
    [0,'Всё. Нас нет дома.','Right. We’re not at home.','Выйдите и скажите.','Go out and tell them.'],
    [1,'Штору опустить?','Shall I lower the curtain?','До первого «бис».','Until they call for an encore.'],
    [1,'А флаг приспустить?','Flag at half-mast too?','Я ещё дышу!','I’m still breathing!'],
    [0,'Камера точно выключена?','You’re sure the camera’s off?','Коллеги машут в ответ.','The team’s waving back.'],
  ],
} as const satisfies Record<string,Page>
