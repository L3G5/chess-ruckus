import {street} from '../ru-street'
import type {Script} from '../writers-room/scripts'
import {dialogue,registerLines} from './dialogue'

export type Variation=1|2|3|4|5|6|7|8|9
export type StreetScene=typeof street[keyof typeof street][number]
export type StreetId=StreetScene['id']

// The first three slots are the original non-prop routines. Keep their
// positions, share links and saved replays stable.
export function streetScene(kind?:string,variant?:Variation):StreetScene|undefined{
  if(!variant||variant<3)return
  if(kind==='slap'||kind==='dodge')return street.slap[variant-3]
  if(kind==='mock'||kind==='glare')return street.mock[variant-3]
}

export const streetTranslations:Record<string,string>={}
export const streetScripts=new Map<StreetId,Script[]>()
for(const act of [...street.slap,...street.mock]){
  streetTranslations[act.title[1]]=act.title[0]
  registerLines(streetTranslations,act.lines)
  streetScripts.set(act.id,act.lines.map(dialogue))
}

export const streetPoster:Record<StreetId,number>={
  snowball:.83,string:.50,keeper:.466,rocker:.43,pillow:.554,blink:.56,ladushki:.83,
  marks:.32,bublik:.311,frog:.404,drum:.814,puppet:.302,whirligig:.161,yawn:.36,
}
export const streetDuration=3600
export const streetQuiet=2300

export function reading(scene:StreetScene,first?:string){
  const index=scene.lines.findIndex(row=>row[2]===first)
  return index<0?undefined:index
}
