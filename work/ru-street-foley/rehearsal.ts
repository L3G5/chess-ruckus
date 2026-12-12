import { Hz, isVoice, sample } from '../foley/instruments'
import { scoreCue, type Score } from '../foley/score'
import { actors, levels, stereo } from '../ru-finale-foley/mix'
import { street } from '../ru-street'
import { scoreStreet } from './index'

export const scenes = [...street.slap, ...street.mock]
const pawns = actors.filter(a=>a.role==='p')
const queens = actors.filter(a=>a.role==='q')
export const shows = (seed = 42, ms = 3600, row = seed) => scenes.map((scene,i)=>{
  const index = seed+i
  const first = pawns[index%pawns.length]
  const second = i<street.slap.length ? pawns[(index+8)%pawns.length] : queens[index%queens.length]
  const pair = [first, second] as const
  const mix = (voices=true) => scoreStreet(scene.id,seed,ms,pair,voices,row)
  return {id:scene.id,first:scene.lines[(row>>>0)%3][0],pair,mix,ms}
})

export const marks = (score:Score) => score.hits.map(hit=>({
  ...hit,
  mark:Number((hit.at/score.seconds).toFixed(6)),
  vocal:isVoice(hit.sound),
}))

export function bounds(hit:Score['hits'][number]) {
  const start = 1000*(hit.at - (hit.attack ?? 0))
  return {start,end:start+1000*sample(hit.sound,hit.take).length/Hz/hit.rate}
}

export const db = (x:number)=>20*Math.log10(x)
export const median = (xs:number[])=>{
  const sorted=xs.slice().sort((a,b)=>a-b), mid=sorted.length/2
  return (sorted[Math.floor(mid)] + sorted[Math.ceil(mid)-1])/2
}

export function reference(voices:boolean, seed=42) {
  return (['slap','mock','slap-clap','slap-return','mock-crown','mock-bow'] as const).map(id=>{
    const score=scoreCue(id,'p',seed,false,voices)
    return levels(stereo(score,0),score.seconds*1000).rms
  })
}
