import { scoreDuet, type scoreFinale } from '../ru-finale-foley'
import { parts } from './parts'

/** The actor on the left stays at −.57 and the actor on the right at +.57.
 * Individual props can move between them on their own contact marks. */
export const scoreVariant: typeof scoreFinale = (id, seed, beats, cast, totalMs, voices) => {
  const cues = Object.hasOwn(parts,id) ? parts[id as keyof typeof parts] : undefined
  return scoreDuet(cues,seed,beats,cast,totalMs,voices)
}
