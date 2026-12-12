import { Hz, isVoice, sample } from '../foley/instruments'
import { clubBits } from '../ru-club'
import { clubTitles } from '../ru-club/titles'
import { actors } from '../ru-finale-foley/mix'
import { scoreLive } from '../ru-stage-foley'
import { liveSequence } from '../russian-comedy/stories'

type Key = keyof typeof clubBits
export const keys = Object.keys(clubBits) as Key[]
export const db = (x:number) => 20*Math.log10(x)
export const median = (a:number[]) => {
  const ordered = a.slice().sort((x,y)=>x-y)
  return (ordered[Math.floor((a.length-1)/2)]+ordered[Math.floor(a.length/2)])/2
}

// Use the two actual companies. Include a former pawn playing a new part.
export function shows(seed=42, clock:number|'board'=1, promoted=false) {
  return keys.flatMap(key => clubBits[key].map((_,row) => {
    const [,,a,b] = clubTitles[key]
    const select = (seat:0|1) => {
      const role = seat ? b : a
      const voice = promoted && role!=='k' ? 'p' : role
      const available = actors.filter(p=>p.role===voice)
      return {role,name:available[(seed+row+seat)%available.length].name}
    }
    const pair = [select(0),select(1)] as const
    let ms = 0
    const beats = liveSequence(key,row).beats.map(beat=>{
      const start = ms
      const duration = clock==='board' ? 1420+Math.max(10,beat.ru.length,beat.en.length)*40 : beat.duration/clock
      ms += duration
      return {...beat,start,duration}
    })
    const mix = (voices=true) => scoreLive(key,row,seed,beats,pair,ms,voices)
    return {id:key+'/'+row,key,row,pair,seed,beats,ms,mix}
  }))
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
