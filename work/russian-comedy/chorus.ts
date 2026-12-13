import { chorusBits } from '../ru-chorus'
import { ensembleTakes } from '../ru-ensemble'
import { dialogue,registerLines } from './dialogue'

export type Theme=(typeof ensembleTakes)[number]['id']
export type GroupClip=`${'alarm'|'mate'}-${Theme}`
export const chorusTranslations:Record<string,string>={}

export const chorus=ensembleTakes.map(({id,title:[ru,en]},take)=>{
  const {check,mate}=chorusBits[id]
  registerLines(chorusTranslations,check)
  registerLines(chorusTranslations,mate)
  function title(end:boolean){
    const name=(end?'Mate · ':'Check · ')+en
    chorusTranslations[name]=(end?'Мат · ':'Шах · ')+ru
    return name
  }
  return {
    take,theme:id,
    check:{id:`alarm-${id}` as GroupClip,name:title(false),scripts:check.map(dialogue)},
    mate:{id:`mate-${id}` as GroupClip,name:title(true),scripts:mate.map(dialogue)},
  }
})

export function company(take:number,mate:boolean){
  return mate?chorus[take].mate:chorus[take].check
}
