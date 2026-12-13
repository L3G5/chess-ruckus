import type { Role } from '../choreography/model'
import { random } from '../choreography/motion'
import { isVoice, type Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { clubSheets } from '../ru-club-foley'
import { courierSheets } from '../ru-courier-foley'
import { sketches } from './sketches'
import { exchanges } from './exchanges'

type Beats = readonly { start: number, duration: number, speaker: 0 | 1 }[]
type Actor = { role: Role, name: string }
type Cast = readonly [Actor, Actor]
const acts = { ...exchanges, ...clubSheets, ...courierSheets }
type Situation = keyof typeof acts

// One unit is one line in the acting score. Position is relative to the stage
// center, so the same scene can play at the center or on either game board.
export type Cue = readonly [mark: number, sound: Sound, gain: number, rate: number, position: number]
export type Delivery = 'tell' | 'ask' | 'call' | 'pair' | 'soft' | 'flat' | 'wait' | 'snap' | 'after'
export type Sheet = readonly [lines: readonly Delivery[], ...cues: Cue[]]

// Time from sample start to the accent, in seconds at natural pitch.
const lead: Partial<Record<Sound, number>> = {
  glove:.115, felt:.078, paper:.092, whisper:.063, air:.134,
  hinge:.115, skid:.103, ascend:.113, descend:.147,
  grunt:.084, chirp:.045, squeak:.074, hum:.1, gasp:.059, aria:.192,
  yap:.054, ask:.067, mutter:.086, hic:.065,
}
const fallback: Record<Role,Sound> = {
  p:'yap', r:'grunt', n:'hic', b:'whisper', q:'aria', k:'hum',
}

function perform(
  sheet: Sheet | undefined, live: boolean, row: number, seed: number,
  beats: Beats, cast: Cast, totalMs: number, voices: boolean,
) {
  const score = new Score(seed, totalMs / 1000, voices)
  if (!sheet || !(totalMs > 0)) return score
  function play([mark, sound, gain, rate, position]: Cue) {
    const i = Math.floor(mark)
    const beat = beats[i]
    if (!beat || beat.duration <= 0) return
    const ms = beat.start + beat.duration * (mark - i)
    if (!(ms >= 0 && ms < totalMs)) return
    const spread = sound === 'string' ? 0 : sound === 'glass' ? .009 : .034
    score.add(sound, ms / totalMs, gain, rate, position, spread)
    const attack = lead[sound]
    if (attack) {
      const hit = score.hits[score.hits.length - 1]
      hit.attack = attack / hit.rate
    }
  }

  // Keep the same takes, positions and pitches for the props when the actors
  // fall silent. A prop sound on a performer's regular talk cue stays backstage.
  const [lines, ...business] = sheet
  for (const cue of business) if (!isVoice(cue[1])) play(cue)
  if (voices) {
    for (const cue of business) if (isVoice(cue[1])) play(cue)
    lines.forEach((delivery, i) => {
      const beat = beats[i]
      if (!beat || beat.duration <= 0) return
      const { speaker } = beat
      const { role, name } = cast[speaker]
      const position = speaker ? .32 : -.32
      const notes = personalLine(role, name)?.filter(([sound]) => isVoice(sound))
      const head = notes?.[0] ?? [fallback[role], .2, .133, 1] as const
      const tail = notes?.at(-1) ?? head
      // Same head and shoulder stresses as sketchPose and livePose.
      const shift = live ? random(seed, speaker + 3 * row) * .033
        : random(seed + 37 * i + speaker * 53, 2) * .074
      const first = i + (live ? .221 : .172) + shift
      const last = i + (live ? .46 : .52) + shift
      const loud = live ? .81 : .94
      const say = (note: typeof head, at: number, gain: number, pitch: number) =>
        play([at, note[0], loud * note[2] * gain, note[3] * pitch, position])
      switch (delivery) {
        case 'tell': say(head, first, 1, 1); break
        case 'ask': say(notes?.find(([sound]) => sound === 'ask') ?? tail, first, .96, 1.084); break
        case 'call': say(tail, first, 1.12, 1.103); break
        case 'soft': say(head, first, .73, .945); break
        case 'flat': say(head, first, .86, .882); break
        case 'wait': say(tail, last, .92, .97); break
        // Leave the downbeat and the second stress to the physical gag.
        case 'after': say(tail, i + .69 + shift, .99, 1.075); break
        case 'snap': say(tail, first, 1.05, 1.013); break
        case 'pair':
          say(head, first, .94, .97)
          // At fast playback let the long sung note carry both stresses.
          if ((last - first) * beat.duration >= (head[0] === 'aria' ? 335 : 167))
            say(tail, last, .84, 1.065)
          break
      }
    })
  }
  score.hits.sort((a,b) => a.at - b.at)
  return score
}

export function scoreSketch(
  id: string, seed: number, beats: Beats, cast: Cast, totalMs: number, voices = true,
): Score {
  const sheet = Object.hasOwn(sketches, id) ? sketches[id as keyof typeof sketches] : undefined
  return perform(sheet, false, 0, seed, beats, cast, totalMs, voices)
}

export function scoreLive(
  key: Situation, row: number, seed: number, beats: Beats, cast: Cast, totalMs: number, voices = true,
): Score {
  const sheet = Object.hasOwn(acts, key) && Number.isInteger(row) ? acts[key][row] : undefined
  return perform(sheet, true, row, seed, beats, cast, totalMs, voices)
}
