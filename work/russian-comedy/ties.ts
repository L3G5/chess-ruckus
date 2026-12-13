import type { Reason,Status } from '../chess/types'
import { tieBits } from '../ru-ties'
import { dialogue,registerLines } from './dialogue'

export type Tie=Exclude<Reason,'checkmate'>
export type TieClip=`draw-${Tie}`
export type GroupTake=number|Tie
export const tieTranslations:Record<string,string>={}
const labels:Record<Tie,[string,string]>={
  stalemate:['Пат','Stalemate'],
  threefold:['Троекратное повторение','Threefold repetition'],
  'fifty-move':['Правило 50 ходов','Fifty-move rule'],
  insufficient:['Недостаточно материала','Insufficient material'],
}

function entry(key:Tie) {
  const {title,lines}=tieBits[key]
  const name=labels[key][1]+' · '+title[1]
  tieTranslations[name]=labels[key][0]+' · '+title[0]
  registerLines(tieTranslations,lines)
  return {key,id:('draw-'+key) as TieClip,name,scripts:lines.map(dialogue)}
}

export const ties=(Object.keys(labels) as Tie[]).map(entry)
export function tied(key:Tie){return ties.find(entry=>entry.key===key)!}

/** Keep the earlier quiet exchanges in rotation. In the special case of a
 * checked draw, the kings must make it clear that nobody has won. */
export function chooseTie(status:Status,seed:number):Tie|undefined{
  if(!status.over||!status.reason||status.winner||status.reason==='checkmate')return
  if(!status.check&&((seed>>>10)&3)===3)return
  return status.reason
}
