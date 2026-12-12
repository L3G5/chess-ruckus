import { anecdotes } from '../anekdot'
import { createPosition, type Role } from '../chess'
import { Hz } from '../foley/instruments'
import { render } from '../foley/render'
import type { Score } from '../foley/score'
import { liveBits } from '../russian-comedy/stories'
import { pair } from '../ru-live-acting/pairs'
import { liveSequence, sketchSequence, situations, titles, type PairSequence } from '../russian-comedy/stories'
import { companyFor } from '../writers-room/cast'
import { scoreLive, scoreSketch } from './index'

const positions = [createPosition(), createPosition('bughouse',518,'B')]
const names = companyFor(positions)
export const actors = positions.flatMap(p => p.board.flatMap(c =>
  c ? [{ role:c.role, name:names.get(c.id)!.name }] : []))

function choose(role: Role, index: number) {
  const group = actors.filter(actor => actor.role === role)
  return group[index % group.length]
}

export function programs(seed: number, speed = 1) {
  function clock(sequence: PairSequence) {
    const beats = sequence.beats.map(({speaker,start,duration}) =>
      ({speaker, start:start / speed, duration:duration / speed}))
    return { beats, totalMs:sequence.duration / speed }
  }
  const sketches = anecdotes.map(({id,pair:[a,b]}, i) => {
    const {beats,totalMs} = clock(sketchSequence(id))
    const cast = [choose(a,i+seed),choose(b,i+seed+1)] as const
    const mix = (voices=true) => scoreSketch(id,seed,beats,cast,totalMs,voices)
    return {id,beats,cast,mix,totalMs}
  })
  const live = situations.flatMap(key =>
    liveBits[key].map((_, row) => {
      const {beats,totalMs} = clock(liveSequence(key,row))
      const [,,lead,partner] = titles[key]
      const [a,b] = speed === 1 ? [lead,partner] : pair(key,row,seed)
      const cast = [choose(a,row+seed),choose(b,row+seed+1)] as const
      const mix = (voices=true) => scoreLive(key,row,seed,beats,cast,totalMs,voices)
      return {id:key+'/'+row,beats,cast,mix,totalMs}
    }))
  return [...sketches,...live]
}

const offline = { createBuffer(n: number, length: number) {
  const tracks = Array.from({length:n}, () => new Float32Array(length))
  return {getChannelData: (i: number) => tracks[i]}
} } as unknown as BaseAudioContext

export function stereo(score: Score, pan: number) {
  const clip = render(offline,score,pan)
  return [clip.getChannelData(0), clip.getChannelData(1)] as const
}

export function levels(tracks: ReturnType<typeof stereo>, ms: number) {
  let peak = 0, energy = 0, tail = 0
  for (const channel of tracks) {
    for (let i = 0; i < channel.length; i++) {
      const sample = channel[i]
      peak = Math.max(peak,Math.abs(sample))
      energy += sample * sample
      if (i >= ms * Hz / 1000) tail = Math.max(tail,Math.abs(sample))
    }
  }
  return {peak,rms:Math.sqrt(energy / (2*ms*Hz/1000)),tail}
}
