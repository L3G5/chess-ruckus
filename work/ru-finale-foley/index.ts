import type { Role } from '../choreography/model'
import { isVoice, type Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { finaleOffset } from '../ru-finale-acting'
import { parts } from './parts'

type Beat = {start: number, duration: number, speaker: 0|1}
type Actor = {name: string, role: Role}
type Stress = 'opening' | 'ending'
export type Cue = readonly [
  mark: number, sound: Sound | Stress, gain: number, pitch: number, source?: 'A' | 'B' | number,
]

const fallback: Record<Role,Sound> = {p:'yap',r:'grunt',n:'hic',b:'whisper',q:'aria',k:'hum'}
// Seconds of lead at natural pitch. The contact mark is where the stroke
// or vowel is heard at full weight. Hard impacts speak at once.
const lead: Partial<Record<Sound,number>> = {
  glove:.115, felt:.078, paper:.092, air:.134, hinge:.115, skid:.103, shutter:.012,
  whisper:.063, grunt:.084, chirp:.045, squeak:.074, hum:.1, gasp:.059,
  ascend:.113, descend:.147, aria:.192, yap:.054, ask:.067, mutter:.086, hic:.065,
}

/** A mark of 3.25 is a quarter of the way through line 3 (zero based).
 * Letters follow the moving pieces. A number pins a prop to a stage X.
 * With no source the accent follows the speaker, even on consecutive turns. */
export function scoreFinale(
  id: string, seed: number, beats: readonly Beat[], cast: readonly [Actor,Actor], totalMs: number, voices = true,
): Score {
  const cues = Object.hasOwn(parts,id) ? parts[id as keyof typeof parts] : undefined
  return scoreDuet(cues,seed,beats,cast,totalMs,voices,(seat,i,t) => finaleOffset(id,seat,i,t,seed)[0])
}

export function scoreDuet(
  cues: readonly Cue[] | undefined, seed: number, beats: readonly Beat[], cast: readonly [Actor,Actor],
  totalMs: number, voices = true, offset?: (seat: 0|1, line: number, t: number) => number,
): Score {
  const seconds = Number.isFinite(totalMs) ? Math.max(0,totalMs/1000) : 0
  const score = new Score(seed,seconds,voices)
  if (!seconds || !cues) return score
  const lines = voices ? cast.map(({role,name}) => personalLine(role,name)?.filter(([s]) => isVoice(s))) : []

  // Prop takes must survive the voice switch unchanged. Score chooses a
  // take by event index, so record the physical action first, then dialogue.
  for (const vocal of [false,true]) {
    if (vocal && !voices) break
    for (const [mark,sound,gain,pitch,source] of cues) {
      const stress = sound === 'opening' || sound === 'ending'
      if ((stress || isVoice(sound)) !== vocal) continue
      const i = Math.floor(mark), t = mark-i, beat = beats[i]
      if (!beat || !(beat.duration > 0)) continue
      const at = beat.start + t*beat.duration
      if (!(at >= 0 && at < totalMs)) continue
      const seat = source === 'A' ? 0 : source === 'B' ? 1 : beat.speaker
      const x = typeof source === 'number' ? source
        : (seat ? .57 : -.57) + (offset?.(seat,i,t) ?? 0)

      const note = stress ? lines[seat]?.at(sound === 'opening' ? 0 : -1) : undefined
      const sample = stress ? note?.[0] ?? fallback[cast[seat].role] : sound
      const volume = note ? gain*note[2]/.14 : gain
      const rate = note ? pitch*note[3] : pitch
      // The king's sung octaves, the fork and the bow need fixed tuning.
      const spread = sound === 'aria' || sound === 'string' || sound === 'glass' ? 0 : .028
      // Match the two-person stage mix, with a separate trim on foley.
      score.add(sample,at/totalMs,volume*(vocal ? .88 : .77),rate,.56*x,spread)
      const attack = lead[sample]
      if (attack) {
        const hit = score.hits[score.hits.length-1]
        hit.attack = attack/hit.rate
      }
    }
  }
  score.hits.sort((a,b) => a.at-b.at)
  return score
}
