import type {Script} from '../writers-room/scripts'
import {afterDark} from '../ru-after-dark'
import {interludes} from '../ru-captures'
import {first} from '../ru-pair-lines/first'
import type {Era} from '../eras'

/** The number identifies the speaker of the setup. Both languages always
 * share a gesture, speaker order and content rating. */
export type Exchange=readonly [0|1,string,string,string,string,'language'?]
export function dialogue(row:Exchange):Script{
  return {lead:row[0]?'other':'actor',line:row[2],reply:row[4],
    ...(row[5]==='language'?{language:true}:{})}
}

export const captureDialogue:Record<string,Script[]>={}
export const captureTranslations:Record<string,string>={}

export function registerLines(target:Record<string,string>,rows:readonly Exchange[]){
  for(const [,a,b,c,d] of rows){
    target[b]=a
    target[d]=c
  }
}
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
