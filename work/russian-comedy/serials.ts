import { serials } from '../ru-serials'
import type { Piece } from '../chess'
import type { Moment } from '../ru-serial-acting'
import type { Beat, Sequence } from './stories'

export type Serial=typeof serials[number]
export type SerialId=Serial['id']
export type Ending=Exclude<Moment,'setup'|'middle'>
export type Cue={moment:Moment,seed:number}
export type Run={id:SerialId,steps:readonly Cue[]}
export type Chapter=Run&{actor:Piece}
export type { Moment }

export const series=new Map<SerialId,Serial>(serials.map(s=>[s.id,s]))
export const endings=(id:SerialId):Ending[]=>['move','take',series.get(id)!.role==='k'?'check':'taken']
export const ended=({moment}:Cue)=>moment!=='setup'&&moment!=='middle'
export const latest=({steps}:Run)=>steps[steps.length-1]

export function dialogue(id:SerialId,moment:Moment){
  const book=series.get(id)!
  if(moment==='check')return 'check' in book?book.check:undefined
  if(moment==='taken')return 'taken' in book?book.taken:undefined
  return book[moment]
}

export const serialTranslations:Record<string,string>={}
for(const {id,title} of serials){
  serialTranslations[title[1]]=title[0]
  for(const moment of ['setup','middle',...endings(id)] as const){
    const [ru,en]=dialogue(id,moment)!
    serialTranslations[en]=ru
  }
}

export const posters:Record<SerialId,number>={
  iron:1.5,salt:.432,crumbs:.713,scales:1.56,ice:.391,elastic:.52,
  paper:2.69,china:.49,barber:.364,dog:.416,stork:2.51,paint:1.682,
  letter:.327,disguise:.63,faint:1.623,parrot:.383,crest:1.42,tooth:1.586,
}

export function beatFor(id:SerialId,moment:Moment,start=0):Beat{
  const [ru,en]=dialogue(id,moment)!
  const duration=Math.min(3000,Math.max(1650,745+Math.max(ru.length,en.length)*53))
  return {speaker:0,start,duration,ru,en}
}

const spacing=73
/** Preserve the final performance and its ending in the public three-beat
 * version. A game may have gone directly from the setup to a capture. */
export function studioEnding(run:Run){
  const last=latest(run)
  const row=endings(run.id).findIndex(m=>m===last.moment)
  if(row>=0)return {seed:(last.seed-spacing*2)>>>0,row}
}

export function excerptFor(id:SerialId,seed:number,index:number):Run{
  const last=endings(id)[(index>>>0)%3]
  const steps=(['setup','middle',last] as const).map((moment,i)=>({moment,seed:(seed+spacing*i)>>>0}))
  return {id,steps}
}

/** A replay stops at the last line the audience heard. A story can even
 * last just two lines if its actor is captured before a second outing. */
export function serialSequence(run:Run):Sequence{
  let duration=0
  const beats=run.steps.map(cue=>{
    const b=beatFor(run.id,cue.moment,duration)
    duration+=b.duration
    return b
  })
  return {serial:run,row:endings(run.id).findIndex(m=>m===latest(run).moment),beats,duration}
}
