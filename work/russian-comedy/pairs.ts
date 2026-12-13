import type {Script} from '../writers-room/scripts'
import {afterDark} from '../ru-after-dark'
import {interludes} from '../ru-captures'
import {first} from '../ru-pair-lines/first'
import type {Era} from '../eras'

import { dialogue,registerLines } from './dialogue'
export { dialogue, registerLines, type Exchange } from './dialogue'

export const captureDialogue:Record<string,Script[]>={}
export const captureTranslations:Record<string,string>={}

for(const [key,act] of Object.entries(interludes)){
  const {language,cheeky}=afterDark[key as keyof typeof afterDark]
  captureDialogue[key]=[...act.lines.map(dialogue),{...dialogue(language),language:true},
    {...dialogue(cheeky),cheeky:true}]
  registerLines(captureTranslations,[language,cheeky])
  captureTranslations[act.title[1]]=act.title[0]
  registerLines(captureTranslations,act.lines)
}

// The principal acts predate alternate takes. Keep their numbered
// dialogue stable and let an unnumbered walk-in see the physical gag.
const readings=new Map<string,Script[]>()
for(const [key,lines] of Object.entries(first)){
  registerLines(captureTranslations,lines)
  readings.set(key,lines.map(dialogue))
}

export function pairReadings(key:string,style:Era):Script[]{
  const lines=readings.get(key)
  if(!lines)return []
  const cast=style==='medieval'?4:style==='modern'?5:3
  return [lines[0],lines[cast],lines[1],lines[2]]
}
