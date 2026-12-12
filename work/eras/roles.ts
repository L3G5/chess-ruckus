import type { Performer } from '../writers-room/cast'
import type { Script } from '../writers-room/scripts'

type Part = Pick<Performer, 'bio' | 'sample'> & Partial<Pick<Performer, 'move' | 'takes' | 'exits'>>
export type Profiles = Record<string, Part>
export type Duets = Record<string, Record<string, [string, string]>>

export function part(bio: string, sample: string,
  changes?: Partial<Pick<Performer, 'move' | 'takes' | 'exits'>>): Part {
  return { bio, sample, ...changes }
}

// Each beat occupies an existing slot, with the original speaker, language
// setting and callback timing. Omit a slot to keep the original performance.
type Beats = string | [string, string]
export function dub(cues: Script[], edits: Record<number, Beats>): Script[] {
  return cues.map((cue, i) => {
    const copy = edits[i]
    if (!copy) return cue
    const [line, reply] = typeof copy === 'string' ? [copy] : copy
    return cue.callback ? { ...cue, line, callback: reply } : { ...cue, line, reply }
  })
}
