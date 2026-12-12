import { anecdotes } from '../anekdot'
import { createPosition, type Role } from '../chess'
import { Hz } from '../foley/instruments'
import { render } from '../foley/render'
import type { Score } from '../foley/score'
import { scoreSketch } from '../ru-stage-foley'
import { sketchSequence } from '../russian-comedy/stories'
import { companyFor } from '../writers-room/cast'

const boards = [createPosition(),createPosition('bughouse',518,'B')]
const cast = companyFor(boards)
export const actors = boards.flatMap(pos=>pos.board.flatMap(p=>p ? [{role:p.role,name:cast.get(p.id)!.name}] : []))

const offline = {createBuffer(n:number,length:number) {
  const data = Array.from({length:n},()=>new Float32Array(length))
  return {getChannelData:(i:number)=>data[i]}
}} as unknown as BaseAudioContext

export function stereo(score:Score,pan:number) {
  const output = render(offline,score,pan)
  return [output.getChannelData(0),output.getChannelData(1)]
}

export function levels(channels:Float32Array[],ms:number) {
  const frames = ms*Hz/1000
  let energy = 0, peak = 0, tail = 0
  for (const data of channels) for (let i=0;i<data.length;i++) {
    const x = data[i]
    peak = Math.max(peak,Math.abs(x))
    if (i>=frames) tail = Math.max(tail,Math.abs(x))
    energy += x*x
  }
  return {peak,tail,rms:Math.sqrt(energy/(frames*channels.length))}
}

// Match the company, seed and output used for the original stage recordings.
export function reference(voices:boolean) {
  const choose = (role:Role, index:number) => {
    const company = actors.filter(a=>a.role===role)
    return company[(42+index)%company.length]
  }
  return anecdotes.map(({id,pair:[a,b]},n)=>{
    const {beats,duration} = sketchSequence(id)
    const score = scoreSketch(id,42,beats,[choose(a,n),choose(b,n+1)],duration,voices)
    return levels(stereo(score,0),duration).rms
  })
}
