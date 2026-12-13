import { other } from '../writers-room/scripts'

// A single pawn in the next row keeps getting a different seatmate.
// Each entry starts in Russian. The English keys travel in the library.
export const frontTranslations:Record<string,string>={'Front row':'Первый ряд'}

type Pair=readonly [ru:string,en:string]
function scene(title:Pair,complaint:Pair,answer:Pair){
  for(const [ru,en] of [title,complaint,answer])frontTranslations[en]=ru
  return {name:title[1],scripts:[other(complaint[1],answer[1])]}
}

export const frontRow={
  p:scene(
    ['Место у прохода','Aisle Seat'],
    ['Видно только полсцены!','I can only see half the stage!'],
    ['Так и билет за полцены.','You paid half price.'],
  ),
  n:scene(
    ['Тихий смех','A Quiet Chuckle'],
    ['У нас весь ряд трясётся!','The whole row’s shaking!'],
    ['Я пока только улыбаюсь.','I’m only smiling.'],
  ),
  b:scene(
    ['Рядом с ложей','Private Box'],
    ['Вы нас подслушиваете?','Are you listening in?'],
    ['У вас сюжет интереснее.','Your row has a better plot.'],
  ),
  r:scene(
    ['Чуть в сторону','A Little to the Left'],
    ['Подвинетесь наискосок?','Could you shift diagonally?'],
    ['Мне туда с пересадкой.','I have to change trains.'],
  ),
  q:scene(
    ['Лучший ракурс','Star Billing'],
    ['Вы закрыли звезду!','You’re blocking the star!'],
    ['Я и сзади звезда.','I’m a star from both sides.'],
  ),
  k:scene(
    ['В гардеробе','The Cloakroom'],
    ['Корону сдайте в гардероб!','Please check your crown!'],
    ['Сдавал. Выдали республику.','I did. They gave me a republic.'],
  ),
}
