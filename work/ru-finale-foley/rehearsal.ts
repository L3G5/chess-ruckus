import { finales } from '../ru-finales'
import { actors } from './mix'
import { scoreFinale } from './index'

export function shows(seed = 42, speed = 1, pauses = false) {
  return finales.map(({id,cast,lines},scene) => {
    // A promoted knight retains the pawn's name and opening syllable.
    const select = (seat:0|1) => {
      const role = cast[seat]
      const before = id === 'hatch' && !seat ? 'p' : role
      const company = actors.filter(actor => actor.role === before)
      return {role,name:company[(seed+scene+seat)%company.length].name}
    }
    const pair = [select(0),select(1)] as const
    let totalMs = 0
    const beats = lines.map(([speaker,,ru,en],line) => {
      const start = totalMs
      const duration = (Math.max(1250,670+51*Math.max(ru.length,en.length))+
        (line === lines.length-1 ? 340 : 0)+(pauses ? (scene*419+line*173)%626 : 0))/speed
      totalMs += duration
      return {speaker,start,duration}
    })
    const mix = (voices=true) => scoreFinale(id,seed,beats,pair,totalMs,voices)
    return {id,pair,beats,totalMs,seed,mix}
  })
}

export function cues(show:ReturnType<typeof shows>[number]) {
  return show.mix().hits.map(hit => {
    const ms = hit.at*1000
    const i = show.beats.findIndex(b => b.start<=ms && b.start+b.duration>ms)
    const beat = show.beats[i]
    const t = (ms-beat.start)/beat.duration
    return {...hit,i,t,mark:Number((i+t).toFixed(6))}
  })
}

export const db = (v:number) => 20*Math.log10(v)
export const median = (a:number[]) => a.sort((a,b) => a-b)[Math.floor(a.length/2)]
