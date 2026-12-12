import { Hz, isVoice, sample } from '../foley/instruments'
import { actors } from '../ru-finale-foley/mix'
import { specialPlays, variantSequence } from '../russian-comedy/variants'
import { scoreVariant } from './index'

export const db = (x:number) => 20*Math.log10(x)
export const median = (a:number[]) => {
  const ordered = a.slice().sort((x,y)=>x-y)
  return (ordered[Math.floor((a.length-1)/2)]+ordered[Math.floor(a.length/2)])/2
}

export function shows(seed=42, speed=1, pause=false) {
  return [...specialPlays.values()].map(({id,cast},i) => {
    const select = (seat:0|1) => {
      const available = actors.filter(p=>p.role===cast[seat])
      return available[(seed+i+seat)%available.length]
    }
    const pair = [select(0),select(1)] as const
    const schedule = variantSequence(id)
    let ms = 0
    const beats = schedule.beats.map((beat,j)=>{
      const start = ms
      const duration = (beat.duration+(pause ? (i*311+j*197)%626 : 0))/speed
      ms += duration
      return {...beat,start,duration}
    })
    const mix = (voices=true) => scoreVariant(id,seed,beats,pair,ms,voices)
    return {id,pair,seed,beats,ms,mix}
  })
}

export function cues(show:ReturnType<typeof shows>[number]) {
  return show.mix().hits.map(h=>{
    const at = h.at*1000
    const i = show.beats.findIndex(b=>at>=b.start && at<b.start+b.duration)
    const {start,duration} = show.beats[i]
    const mark = +(i+(at-start)/duration).toFixed(6)
    const onset = at-(h.attack ?? 0)*1000
    const end = onset+sample(h.sound,h.take).length*1000/Hz/h.rate
    return {...h,i,mark,onset,end,vocal:isVoice(h.sound)}
  })
}
