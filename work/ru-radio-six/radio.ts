import type { Page } from '../ru-pair-lines/first'

export const radio = {
  nb:[
    [1,'Ну как, впору?','Good fit?','А на мне примерим?','Can I try it on now?'],
    [0,'Тяжело носить нимб?','Is that halo heavy?','В плечах немного жмёт.','A bit tight across the shoulders.'],
    [0,'А в нимбе врать можно?','Can you lie in a halo?','Я никогда не вру! Ой…','I’ve never told a lie! Ow…'],
    [1,'На свадьбу подойдёт?','Will this do for the wedding?','А поменьше? Мне на палец.','Any smaller? It’s for my finger.'],
    [0,'Снять шлем перед боем?!','Take my helmet off? In battle?!','И нимб у вас в кармане.','You’ll earn a halo in no time.'],
    [0,'Снять вас на видео?','Can I get that on video?','С меня! С меня его снимите!','Get it OFF me!'],
  ],
  bb:[
    [1,'Нас никто не слышал?','Did anyone hear us?','С галёрки просят повторить.','The back row wants that again.'],
    [1,'Вы ведь никому не скажете?','You won’t tell anyone, will you?','А кому ещё?','Who’s left to tell?'],
    [0,'Говорите, тут все свои.','Go on. We’re all family here.','Да вижу. Здравствуй, мама.','So I see. Hello, Mum.'],
    [1,'А жених-то знает?','Does the groom know yet?','Теперь знает. Вон бежит.','He does now. Look at him run.'],
    [1,'Послать гонца?','Shall we send a messenger?','В соседнем графстве уже хохочут.','The next county’s already laughing.'],
    [1,'Вырежьте это, пожалуйста!','Please cut that part out!','Уже. Для анонса.','Already did. For the promo.'],
  ],
  pn:[
    [1,'Назад! Давай назад!','Reverse! Now!','А вы точно учили пешек?!','Ever taught a pawn before?!'],
    [0,'Ну как я паркуюсь?','How’s my parking?','Сразу на три места.','Three spaces in one go.'],
    [0,'А где тут гудок?','Where’s the horn?','Я вместо него! А-а-а!','That’s me! Aaaah!'],
    [1,'Нас на свадьбе ждут!','They’re waiting at the wedding!','Вас до крыльца или прямо в зал?','Front steps or down the aisle?'],
    [0,'Куда править?','Which way do I steer?','В замок! Желательно в ворота!','The castle! Ideally via the gate!'],
    [1,'Чем раньше управляли?','What did you drive before?','Отделом кадров.','Sales. Up twelve percent.'],
  ],
  br:[
    [0,'У вас шумы.','You’ve got a murmur.','Это жильцы.','That’ll be the tenants.'],
    [0,'Вдохните… Не дышите.','Breathe in… Now hold it.','Сейчас. Объявлю по этажам.','Let me tell the other floors first.'],
    [1,'Ой! А предупредить?','Ow! A little warning, Doctor?','Сейчас будет холодно.','This may feel cold.'],
    [1,'Что вы там слышите, доктор?','Doctor, what do you hear?','Тише! Сейчас он ей признается!','Shh! He’s about to propose!'],
    [0,'Давно так колотится?','How long’s it been pounding?','С рассвета. Открыть ворота?','Since dawn. Shall I open the gate?'],
    [0,'Пульс сто двадцать!','Pulse is up to one twenty!','Бухгалтерия бежит на обед.','Payroll’s running out for lunch.'],
  ],
  qq:[
    [1,'А где мой прожектор?','Where’s my spotlight?','Вон тот, зелёный. «Выход».','That green one. EXIT.'],
    [0,'Как я тебе в полумраке?','How do I look in dim light?','Мрака маловато.','Dimmer, dear.'],
    [1,'Отдай! Это мой луч!','Give it back! That’s my light!','Милая, он сам ко мне тянется.','Darling, it’s drawn to me.'],
    [0,'Что кричат из королевской ложи?','What’s that from the royal box?','Верните люстру!','Give us back our chandelier!'],
    [1,'Кто задул мои свечи?','Who blew my candles out?','Ты, дорогая. На верхнем до.','You did, dear. On that high C.'],
    [1,'Я хоть в кадр попала?','Am I even in the shot?','В мой левый глаз. Увеличь.','In my left eye. Zoom in.'],
  ],
  rr:[
    [1,'Сколько снять?','How much off the top?','Чуточку. Этаж.','Just a trim. One floor.'],
    [0,'А по плану вы ниже!','You’re shorter on the plans!','Это я на цыпочках.','I’m on tiptoe.'],
    [1,'У меня же вид на море!','But I’ve got a sea view!','Был. Теперь у меня.','You did. Now I do.'],
    [1,'Мне поближе к оркестру…','Can I sit nearer the orchestra?','Под роялем устроит?','How about under the piano?'],
    [0,'Королю не видно битвы.','The king can’t see the battle.','С табуретки видно!','Get him a stool!'],
    [1,'Наверху всё начальство!','Management’s on the top floor!','С него и начнём сокращения.','That’s where the cuts start.'],
  ],
} as const satisfies Record<string,Page>
