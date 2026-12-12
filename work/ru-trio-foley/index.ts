import type { Role } from '../choreography/model'
import { isVoice, type Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { trioOffset } from '../ru-trio-acting'
import { parts } from './parts'

type Seat = 0 | 1 | 2
type Beat = {start: number, duration: number, speaker: Seat}
type Actor = {role: Role, name: string}
type Cast = readonly [Actor, Actor, Actor]
type Stress = 'opening' | 'ending' | 'question'
const seats = {A:0,B:1,C:2} as const
// Every mark is a zero-based line number plus a fraction of that line.
// Leave the source blank to follow the current speaker. Letters refer to
// moving actors and a coordinate pins a sound to a point on the stage.
export type Cue = readonly [mark: number, sound: Sound | Stress,
  gain: number, pitch: number, source?: keyof typeof seats | number]

const standby: Record<Role,Sound> = {p:'yap',n:'hic',b:'whisper',r:'grunt',q:'aria',k:'hum'}
// Lead in seconds to the accent at ordinary pitch. Keep the shutter's sharp
// second click on the same frame as its flash.
const lead: Partial<Record<Sound,number>> = {
  glove:.115, felt:.078, paper:.092, air:.134, hinge:.115, skid:.103, shutter:.012,
  whisper:.063, grunt:.084, chirp:.045, squeak:.074, hum:.1, gasp:.059,
  aria:.192, yap:.054, ask:.067, mutter:.086, hic:.065,
}

export function scoreTrio(
  id: string, seed: number, beats: readonly Beat[], cast: Cast, totalMs: number, voices = true,
): Score {
  const seconds = Number.isFinite(totalMs) ? Math.max(0,totalMs/1000) : 0
  const score = new Score(seed,seconds,voices)
  if (!seconds || !Object.hasOwn(parts,id)) return score
  const cues: readonly Cue[] = parts[id as keyof typeof parts]
  const lines = voices ? cast.map(({role,name}) => personalLine(role,name)?.filter(([s]) => isVoice(s))) : []
  // Make the prop mix identical with or without the speaking parts.
  for (const vocal of [false,true]) {
    if (vocal && !voices) break
    for (const [mark,sound,gain,pitch,source] of cues) {
      const actor = sound === 'opening' || sound === 'ending' || sound === 'question'
      if ((actor || isVoice(sound)) !== vocal) continue
      const i = Math.floor(mark), t = mark - i
      const beat = beats[i]
      if (!beat || beat.duration <= 0) continue
      const ms = beat.start + beat.duration*t
      if (!(ms >= 0 && ms < totalMs)) continue

      const seat = typeof source === 'string' ? seats[source] : beat.speaker
      const x = typeof source === 'number' ? source : (seat-1)*1.14 + trioOffset(id,seat,i,t,seed)[0]
      const line = lines[seat]
      const note = sound === 'opening' ? line?.[0]
        : sound === 'ending' ? line?.at(-1)
        : sound === 'question' ? line?.find(([s]) => s === 'ask') ?? line?.at(-1) : undefined
      const sample = actor ? note?.[0] ?? standby[cast[seat].role] : sound
      const strength = note ? gain * note[2] / .14 : gain
      const rate = note ? pitch * note[3] : pitch
      const spread = sample === 'string' ? 0 : sample === 'glass' ? .008 : .032
      // Small trim to match the measured level of the two-actor stage.
      score.add(sample,ms/totalMs,.92*strength,rate,x*.4,spread)
      const attack = lead[sample]
      if (attack) {
        const hit = score.hits[score.hits.length-1]
        hit.attack = attack / hit.rate
      }
    }
  }
  score.hits.sort((a,b) => a.at-b.at)
  return score
}
