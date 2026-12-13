import type { Page } from '../ru-pair-lines/first'

export const six = {
  pp:[
    [1,'По руке гадаешь?','Can you read palms?','Вижу дальнюю дорогу.','I see a long journey.'],
    [0,'У тебя на руке комар!','Mosquito on your hand!','Он-то успел увернуться!','At least HE ducked!'],
    [1,'Кто хочет домой пораньше?','Who wants to go home early?','Эй, я тоже руку тяну!','Hey, my hand’s up too!'],
    [0,'Ну как, в перчатках мягче?','Softer with the gloves on?','Скажу, когда приземлюсь.','Ask me when I land.'],
    [1,'Мост-то подняли!','The drawbridge is up!','А мы тебя повыше!','And up you go!'],
    [1,'Я сегодня до пяти.','I clock out at five.','Лови пять. Отдыхай!','Here’s five. You’re off!'],
  ],
  pq:[
    [1,'На прощанье машут вот так.','Here’s how to wave goodbye.','Я помашу, а вы идите.','I’ll wave. You go.'],
    [0,'А мне в ответ помашут?','Will they wave back at me?','Смотря сколько заплатишь.','Depends what you pay them.'],
    [1,'А верхнее до возьмёшь?','Can you take the high notes?','Вас же как-то беру.','I just took the soprano.'],
    [1,'Помаши в королевскую ложу!','Wave to the royal box!','Мам, как ты туда попала?!','Mum, how did you get in there?!'],
    [1,'Помягче кистью, дитя.','A gentle flick of the wrist, child.','Так гусей не разгонишь!','That won’t scare off the geese!'],
    [1,'Ну как, меня снимают?','Are they cutting me out?','Ага. С должности.','Just from the payroll.'],
  ],
  nn:[
    [1,'За тех, кто на ногах!','To those still standing!','А ты таких знаешь?','Do you know any?'],
    [0,'Мы же один раз чокнулись?','We only clinked once, right?','Ой, уже и в ушах двоится!','Oh no. Now I’m hearing double!'],
    [0,'Сколько ещё осилишь?','How many more can you handle?','Стоя? Уже нисколько.','Standing up? None.'],
    [1,'А коням налили?','Did the horses get a drink?','Слушай, кони, по-моему, мы.','I think we’re the horses.'],
    [0,'Первый кубок за короля!','The first cup for the king!','А сам он уже не может?','Can’t he drink his own?'],
    [1,'А нам за что кубки?','What are the trophies for?','За синхронное… Ты куда?!','Synchronized… Where are you going?!'],
  ],
  bp:[
    [0,'Кто кричал «Король — дурак»?','Who yelled “The king’s a fool”?','Сейчас — вы.','You just did.'],
    [1,'А голос мне измените?','Can you disguise my voice?','Бу! Вот так и пищите.','Boo! Now keep that squeak.'],
    [1,'Помогите спрятаться!','Help me hide!','Бегите, я не туда показываю.','Run! I’m pointing the wrong way.'],
    [0,'Какой дискант! У нас в хоре…','What a voice! My choir needs…','А у вас за крик платят?','Do you pay by the scream?'],
    [1,'Мне бы исповедаться…','I’d like to confess…','Писарь! С новой строки!','Scribe! Start a new paragraph!'],
    [1,'А начальник не увидит?','My boss won’t see this, right?','Он пишет «Выше прыгай».','He’s in the chat. “Jump higher.”'],
  ],
  rp:[
    [1,'А где мне взять пропуск?','Where do I get a pass?','Себя покажете.','Just show them yourself.'],
    [0,'Особые приметы?','Any distinguishing marks?','Узор на лбу. Свежий.','A fresh one on my forehead.'],
    [1,'Можно мне уже идти?','Am I free to go?','Как только высохнете.','As soon as you’re dry.'],
    [1,'Мне велели отметиться.','I was told to clock out.','Отлипайте. Следующий!','Peel yourself off. Next!'],
    [1,'А ворота заперты!','But the gates are locked!','Теперь под ними пройдёте.','You’ll fit underneath now.'],
    [1,'Фото на пропуск в профиль?','Side view for my badge photo?','Теперь только анфас.','Face the camera. You’re all front now.'],
  ],
  qp:[
    [1,'Любит…','She loves me…','Стоп. Дальше не рвать.','Stop there. No more petals.'],
    [1,'И это всё мне?!','All that for me?!','Да. Весь лепесток.','Yes. The whole petal.'],
    [0,'Воды! Тут кто-то вянет!','Water! Someone’s wilting!','Мне! Розы потерпят!','For me! The roses can wait!'],
    [1,'А в обморок когда?','When do I faint?','После соло. Ты громче оркестра.','After my solo. You drown out the brass.'],
    [1,'А герцогу что досталось?','What did the duke get?','Ему шип. Он на нём сидит.','A thorn. He’s sitting on it.'],
    [1,'Это на весь фан-клуб?!','That’s for the whole fan club?!','Да. По лепестку на каждого.','Yes. One petal per member.'],
  ],
} as const satisfies Record<string,Page>
