import {specials} from '../ru-variants'
import {schedule} from './stories'

type Play=typeof specials[number]
export type VariantId=Play['id']
export const specialPlays=new Map<VariantId,Play>(specials.map(scene=>[scene.id,scene]))
export const variantTranslations:Record<string,string>={}

for(const {title,lines} of specials){
  variantTranslations[title[1]]=title[0]
  for(const [,,ru,en] of lines)variantTranslations[en]=ru
}

export function variantSequence(id:VariantId){
  const {lines}=specialPlays.get(id)!
  return {...schedule(lines.map(([who,,ru,en])=>[who,ru,en])),specialPlay:id}
}

export const variantStills:Record<VariantId,number>={
  'postcard-pawn':.29,'postcard-knight':1.24,'postcard-bishop':2.32,'postcard-rook':3.16,
  'postcard-queen':2.36,'postcard-again':3.48,'house-king':2.54,'house-rook':3.235,
  'house-swap':.29,'house-across':2.32,'house-long':1.29,'house-standard':3.33,
}
