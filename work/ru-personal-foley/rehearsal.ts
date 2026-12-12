import { Hz, sample, isVoice } from '../foley/instruments'
import { actors } from '../ru-finale-foley/mix'
import { courtParts } from '../ru-personal-court'
import { medievalParts } from '../ru-personal-medieval'
import { modernParts } from '../ru-personal-modern'
import { scorePersonal, type Cast } from './index'
import type { Character } from './model'

export const stories = {court:courtParts, medieval:medievalParts, modern:modernParts}
export const eras = Object.keys(stories) as (keyof typeof stories)[]
export const names = Object.keys(courtParts) as Character[]
export const db = (x:number)=>20*Math.log10(x)
type Show = ReturnType<typeof shows>[number]

export function shows(seed=42, clock:number|'board'=1, selected=eras) {
  return selected.flatMap(era=>names.map(name=>{
    const lines = stories[era][name]
    const who = actors.findIndex(a=>a.name===name)
    const ally = Math.floor(who/16)*16 + (who + 1 + seed%15)%16
    const cast:Cast = [actors[who],actors[ally]]
    let ms = 0
    const beats = lines.map(([ru,en],i)=>{
      const start = ms
      const duration = clock==='board' ? 1420+40*Math.max(10,ru.length,en.length) : 1700/clock
      ms+=duration
      return {start,duration,speaker:i===1 ? 1 as const : 0 as const}
    })
    const mix = (voices=true, pair=cast)=>scorePersonal(name,era,seed,beats,pair,ms,voices)
    return {name,era,cast,beats,mix,ms,id:era+'/'+name}
  }))
}

export function cues(show:Show, pair=show.cast) {
  return show.mix(true,pair).hits.map(hit=>{
    const at=hit.at*1000
    const i=show.beats.findIndex(b=>b.start<=at && at<b.start+b.duration)
    const {start,duration}=show.beats[i]
    const mark=+(i+(at-start)/duration).toFixed(5)
    const onset=at-1000*(hit.attack??0)
    const end=onset+sample(hit.sound,hit.take).length*1000/Hz/hit.rate
    return {...hit,i,mark,onset,end,vocal:isVoice(hit.sound),before:onset-start,after:start+duration-end}
  })
}

// The choir and the crowd enter together. Keep the players' voices separate
// from these groups and from every other interjection.
export function ensemble(id:string, at:number, previous:number) {
  if (id==='court/Clem') return at===2.52 && previous===2.52
  if (id==='court/Vesper') return at===1.36 && previous===1.36
  return id==='modern/Clem' && at<=1.46 && previous>=1.36
}
