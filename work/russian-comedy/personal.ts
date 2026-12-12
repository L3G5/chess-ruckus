import type { Piece } from '../chess'
import type { Era } from '../eras'
import { personalTitles } from '../ru-personal-titles'
import { courtParts } from '../ru-personal-court'
import { medievalParts } from '../ru-personal-medieval'
import { modernParts } from '../ru-personal-modern'
import type { Beat, PairSequence } from './stories'

export type Character=keyof typeof courtParts
type Translation=readonly [string,string]
type Script=readonly [Translation,Translation,Translation]
const books:Record<Era,Record<Character,Script>>={
  court:courtParts,festival:courtParts,medieval:medievalParts,modern:modernParts,
}
export const character=(name:string):name is Character=>Object.hasOwn(courtParts,name)
export const personalTitle=(name:Character,era:Era)=>personalTitles[era==='festival'?'court':era][name]
export const partFor=(name:Character,era:Era)=>books[era][name]
export const sameBook=(a:Era,b:Era)=>books[a]===books[b]
export const personalTranslations:Record<string,string>=Object.create(null)
for(const book of new Set(Object.values(books)))for(const play of Object.values(book)){
  for(const [ru,en] of play)personalTranslations[en]=ru
}

/** A real game has one entry for the pair, and a separate entry for the
 * return. Keep the first seed and original participants for the replay. */
export type PersonalAct={
  key?:undefined
  name:Character
  cast:readonly [Piece,Piece]
  era:Era
  seed:number
  returning:boolean
}

export type PersonalScene={name:Character,era:Era}
export function personalSequence(name:Character,era:Era,complete=true):PairSequence {
  let duration=0
  const beats:Beat[]=partFor(name,era).map(([ru,en],i)=>{
    const start=duration
    // Leave time to read the slower of the two languages on a busy board.
    const length=1420+Math.max(10,ru.length,en.length)*40
    duration+=length
    return {speaker:i===1?1:0,ru,en,start,duration:length}
  })
  if(!complete)duration=beats.pop()!.start
  return {personal:{name,era},beats,duration,row:0}
}
