import type { Role } from '../choreography/model'
import { type Sound, isVoice } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { street } from '../ru-street'
import { parts } from './parts'

type Actor = { name: string, role: Role }
type Stage = readonly [Actor, Actor]
type Scene = typeof street[keyof typeof street][number]
export type Id = Scene['id']
export type Cue = readonly [
  mark: number, sound: Sound, gain: number, rate: number, pan: number, row?: number,
]
// Each turn has its own emphasis point, strength and inflection. Select a
// reading by who opens the scene. The prankster stays on the listener's left.
type Stress = readonly [mark: number, strength: number, pitch: number]
type Reading = readonly [opening: Stress, answer: Stress]
export type Part = {
  business: Cue[]
  pawn: Reading
  partner: Reading
}

const scenes: Scene[] = [...street.slap, ...street.mock]
const fallback: Record<Role,Sound> = {p:'yap', r:'grunt', n:'hic', b:'whisper', q:'aria', k:'hum'}
// Time from onset to contact or vowel stress in seconds at natural pitch.
const lead: Partial<Record<Sound,number>> = {
  glove:.115, felt:.078, paper:.092, air:.134, shutter:.012, hinge:.115, skid:.103,
  ascend:.113, descend:.147, whisper:.063, grunt:.084, chirp:.045, squeak:.074,
  hum:.1, gasp:.059, aria:.192, yap:.054, ask:.067, mutter:.086, hic:.065,
}

/** Cast is in spatial order. The row index selects the speaking order.
 * The board and library can share the same take at different speeds. */
export function scoreStreet(
  id: string, seed: number, ms: number, cast: Stage, voices = true, row = seed,
): Score {
  const seconds = Number.isFinite(ms) ? Math.max(0,ms/1000) : 0
  const score = new Score(seed,seconds,voices)
  const scene = scenes.find(s=>s.id===id)
  if (!scene || !seconds) return score
  const part = parts[scene.id]
  const take = (row >>> 0) % scene.lines.length
  const [first,opening,,reply] = scene.lines[take]
  function play([mark,sound,gain,rate,pan]: Cue) {
    const spread = sound === 'string' || sound === 'glass' || sound === 'reverse' ? 0 : .025
    score.add(sound,mark,gain,rate,pan,spread)
    const hit = score.hits[score.hits.length-1]
    const attack = lead[sound]
    if (attack) hit.attack = attack / hit.rate
  }

  // The prop takes depend on their cue index. Keep them identical when
  // the actors fall silent, including the sounds behind the mimed lines.
  const cues = part.business.filter(cue=>cue[5] == null || cue[5] === take)
  for (const cue of cues) if (!isVoice(cue[1])) play(cue)
  if (voices) {
    for (const cue of cues) if (isVoice(cue[1])) play(cue)
    const reading = first ? part.partner : part.pawn
    for (const [turn,[mark,strength,pitch]] of reading.entries()) {
      const seat = turn === 0 ? first : 1-first
      const {role,name} = cast[seat]
      const personal = personalLine(role,name)?.filter(([s])=>isVoice(s))
      const note = personal?.at(turn ? -1 : 0)
      // Keep the same performance across languages. Borrow the stress of
      // the Russian reading for the little rise or bark at the end.
      const line = turn ? reply : opening
      const gain = strength*(note?.[2] ?? .133)*(line.includes('!') ? 1.055 : 1)
      const rate = pitch*(note?.[3] ?? 1)*(line.includes('?') ? 1.068 : 1)
      play([mark,note?.[0] ?? fallback[role],gain,rate,seat ? .32 : -.32])
    }
  }
  score.hits.sort((a,b)=>a.at-b.at)
  return score
}
