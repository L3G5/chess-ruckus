import type {Page} from './first'

// The first line belongs to the departing piece when the leading number is 1.
export const transport={
  np:[
    [0,'Держитесь за ручку!','Hang on to the handle!','А ручке за что?','What’s it hanging on to?'],
    [1,'А вы точно до конечной?','All the way to the last stop?','Где отцепитесь, там и она.','Yours is wherever you let go.'],
    [0,'Потеснитесь, люди висят!','Move over! People are hanging on!','А я, по-вашему, люстра?','And I’m a chandelier, am I?'],
    [0,'За багаж доплатите.','Your luggage costs extra.','Багаж сверху! Внизу я!','My bag’s up top! This is me!'],
    [1,'Вы на скаку подковы меняете?','Can you change shoes at a gallop?','Пока только пассажиров.','So far, just the passengers.'],
    [0,'Передайте за проезд!','Pass your fare up front!','Могу поручень передать.','Can I send you the handle instead?'],
  ],
  nr:[
    [1,'Бар закрыт!','The bar’s closed!','А карусель до скольких?','What time does the carousel close?'],
    [1,'Всё! Последний заказ!','Last orders, please!','Мне ещё кружок!','Another round for me!'],
    [1,'Так вы же только что вышли!','You only just went out!','Я к вам с другой стороны.','I’ve come round the other side.'],
    [1,'У вас голова не кружится?','Head spinning?','Кружится. Туловище отстаёт.','Yes. The rest of me’s a lap behind.'],
    [1,'С вас медяк за каждый круг.','One copper for each turn.','Вас уже двое. Делите.','I see two of you now. Split it.'],
    [1,'Приложите карту ещё раз.','Please tap your card again.','Сейчас до вас доеду!','When I get back round to you!'],
  ],
  nq:[
    [0,'Держитесь, Ваше Величество!','Hold on tight, Your Majesty!','А махать чем?','Then how am I supposed to wave?'],
    [1,'До дворца без пересадок?','Is it direct to the palace?','До поворота со мной. Дальше сами.','I’ll take you to the bend. Then you fly.'],
    [0,'Куда подать карету?','Where do you want the carriage?','Под меня! Под меня!','Under me! Under me!'],
    [1,'Публика хочет видеть меня!','The audience wants to see me!','Сейчас первый ряд вас поймает.','The front row’s about to catch you.'],
    [0,'Не бойтесь, я из конной гвардии!','Easy now. I’m in the Royal Cavalry!','А где, простите, конь?','Then where’s the horse, if I may ask?'],
    [0,'Оцените поездку!','How was your ride?','Погодите, звёзды ещё летят.','Hang on. I’m still counting stars.'],
  ],
  bn:[
    [0,'Икота прошла?','Hiccups gone?','К вам перешла.','You’ve got them now.'],
    [0,'Вас кто-то вспоминает.','Quick, hold your breath!','А я теперь о вас.','Too late. Hold yours.'],
    [0,'И давно это у вас?','How long have you had it?','У меня было до встречи с вами.','I had it right up until we met.'],
    [1,'У вас тут эхо?','Is there an echo in here?','Теперь оно во мне.','It’s in me now.'],
    [1,'А как же обет молчания?','What about your vow of silence?','Там про икоту ни слова.','It never mentioned hiccups.'],
    [0,'Вы микрофон выключили?','Did you mute your mic?','Да. Теперь вы свой.','Yes. Now mute yours.'],
  ],
  pb:[
    [1,'Я буквально два слова!','Just a quick word!','И оба с оглавлением?','With a table of contents?'],
    [1,'Так, на чём мы остановились?','Now, where were we?','На моей ноге.','On my foot.'],
    [0,'Это речь или простыня?','Is that a speech or a bedsheet?','А вы прилягте. Я почитаю.','Lie down. I’ll read it to you.'],
    [1,'А где аплодисменты?','Where’s my applause?','Сейчас. Голову уберите.','Coming up. Mind your head.'],
    [1,'Оглашать весь свиток?','Shall I read the whole scroll?','Оставьте место для себя.','Leave room for yourself.'],
    [0,'Договаривались в двух словах!','You promised the short version!','Это имя файла.','That’s the file name.'],
  ],
} as const satisfies Record<string,Page>
