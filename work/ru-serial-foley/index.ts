import type { Role } from '../choreography/model'
import { isVoice, type Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import type { serials } from '../ru-serials'
import { pawns, knights, bishops } from './floor'
import { rooks, queens, kings } from './royals'

type Story = typeof serials[number]
type Moment = 'setup' | 'middle' | 'move' | 'take' | 'taken' | 'check'
type Actor = {role: Role, name: string}

// Each return to the stage has its own clock. 'opening' and 'ending' select
// vocal stresses from that actor's routine, without their usual extra props.
export type Cue = readonly [mark: number, sound: Sound | 'opening' | 'ending',
  gain: number, rate: number, offset?: number]
export type Part<R extends Role> = {
  [S in Extract<Story,{role:R}> as S['id']]: Record<Extract<keyof S,Moment>, Cue[]>
}
const book: Record<Story['id'], Partial<Record<Moment,Cue[]>>> =
  {...pawns, ...knights, ...bishops, ...rooks, ...queens, ...kings}

// Seconds from onset to audible accent at normal pitch.
const lead: Partial<Record<Sound, number>> = {
  glove:.115, felt:.078, paper:.092, whisper:.063, air:.134,
  hinge:.115, skid:.103, ascend:.113, descend:.147,
  grunt:.084, chirp:.045, squeak:.074, hum:.1, gasp:.059, aria:.192,
  yap:.054, ask:.067, mutter:.086, hic:.065,
}
const standby: Record<Role,Sound> = {
  p:'yap', r:'grunt', n:'hic', b:'whisper', q:'aria', k:'hum',
}

export function scoreSerial(
  id: string, moment: Moment, seed: number, actor: Actor, durationMs: number, voices = true,
): Score {
  const seconds = Number.isFinite(durationMs) ? Math.max(0,durationMs / 1000) : 0
  const score = new Score(seed,seconds,voices)
  if (!seconds || !Object.hasOwn(book,id)) return score
  const row = book[id as Story['id']]
  const cues = Object.hasOwn(row,moment) ? row[moment] : undefined
  if (!cues) return score
  const line = voices ? personalLine(actor.role,actor.name)?.filter(([s]) => isVoice(s)) : undefined

  // The same props must sound exactly the same with voices off. Issue all
  // physical cues before drawing seeded variations for the vocal parts.
  for (const vocal of [false,true]) {
    if (vocal && !voices) break
    for (const [at,part,gain,rate,offset = 0] of cues) {
      const named = part === 'opening' || part === 'ending'
      if ((named || isVoice(part)) !== vocal) continue
      const note = named ? line?.at(part === 'opening' ? 0 : -1) : undefined
      const sound = named ? note?.[0] ?? standby[actor.role] : part
      const strength = note ? gain * note[2] / .14 : gain
      const pitch = note ? rate * note[3] : rate
      const spread = sound === 'string' ? 0 : sound === 'glass' ? .008 : .031
      // One short turn is denser than a long scene with listening pauses.
      // A 1.94 dB trim matches the stage at a 2.1 second reading time.
      score.add(sound,at,.8 * strength,pitch,offset,spread)
      const attack = lead[sound]
      if (attack) {
        const hit = score.hits[score.hits.length-1]
        hit.attack = attack / hit.rate
      }
    }
  }
  score.hits.sort((a,b) => a.at - b.at)
  return score
}
