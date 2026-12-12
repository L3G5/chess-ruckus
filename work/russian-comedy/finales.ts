import { finales } from '../ru-finales'
import { schedule, type PairSequence } from './stories'

type Scene=typeof finales[number]
export type FinaleId=Scene['id']
export const curtains=new Map<FinaleId,Scene>(finales.map(scene=>[scene.id,scene]))
export const finaleTranslations:Record<string,string>={}
export const finaleReasons:Record<FinaleId,readonly [string,string]>={
  'mate-p':['Мат пешкой','Pawn mate'],
  'mate-n':['Мат конём','Knight mate'],
  'mate-b':['Мат слоном','Bishop mate'],
  'mate-r':['Мат ладьёй','Rook mate'],
  'mate-q':['Мат ферзём','Queen mate'],
  smother:['Спёртый мат','Smothered mate'],
  scholar:['Детский мат','Scholar’s mate'],
  fool:['Дурацкий мат','Fool’s mate'],
  hatch:['Мат с превращением в коня','Knight promotion mate'],
  castle:['Мат рокировкой','Castling mate'],
  double:['Мат двойным шахом','Double-check mate'],
  rush:['Мат из резерва','Bughouse drop mate'],
  quiet:['Пат','Stalemate'],
  repeat:['Троекратное повторение','Threefold repetition'],
  fifty:['Правило 50 ходов','Fifty-move rule'],
  bare:['Недостаточно материала','Insufficient material'],
  resign:['Сдача партии','Resignation'],
}

export const finaleStills:Record<FinaleId,number>={
  'mate-p':.32,'mate-n':.47,'mate-b':1.72,'mate-r':1.41,'mate-q':.34,
  smother:.60,scholar:.39,fool:1.31,hatch:1.47,castle:1.12,double:.25,rush:.36,
  quiet:.33,repeat:.33,fifty:1.37,bare:.29,resign:.54,
}
for(const {id,title,lines} of finales){
  const reason=finaleReasons[id]
  finaleTranslations[reason[1]]=reason[0]
  finaleTranslations[title[1]]=title[0]
  for(const [,,ru,en] of lines)finaleTranslations[en]=ru
}

export function finaleSequence(id:FinaleId):PairSequence{
  const {lines}=curtains.get(id)!
  return {...schedule(lines.map(([who,,ru,en])=>[who,ru,en])),finale:id}
}
