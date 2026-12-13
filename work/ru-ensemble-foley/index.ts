import type { Sound } from '../foley/instruments'
import { Score } from '../foley/score'
import type { GroupTake } from '../russian-comedy/ties'
import { scoreTie } from '../ru-tie-foley'
import { ensembleTakes } from '../ru-ensemble'

// Set the accent on the shared gesture. The renderer starts soft brushes
// and moving parts this many seconds early at their natural pitch.
const attack: Partial<Record<Sound, number>> = {
  felt:.078, air:.134, paper:.085, hinge:.114, skid:.091,
  shutter:.012, sizzle:.019, splash:.009, splat:.007,
}

/** One prop track for the whole board. The usual check or result cue
 * plays separately. Keep the held faces at the end of mate in silence. */
export function scoreEnsemble(take: GroupTake, mate: boolean, seed: number, durationMs: number): Score {
  const seconds = Number.isFinite(durationMs) ? Math.max(0, durationMs / 1000) : 0
  if(typeof take==='string')return scoreTie(take,seed,seconds)
  const score = new Score(seed, seconds, false)
  const scene = ensembleTakes[take]
  if (!Number.isInteger(take) || !scene || !seconds) return score
  const [a,b,c] = scene.cues
  function play(at: number, sound: Sound, gain: number, rate: number, pan: number) {
    score.add(sound, at, gain, rate, pan, sound === 'glass' ? 0 : .024)
    const lead = attack[sound]
    if (lead) {
      const hit = score.hits.at(-1)!
      hit.attack = lead / hit.rate
    }
  }

  switch (scene.id) {
    case 'train':
      // A descending fourth, sliding doors, then two axles crossing a join.
      // The stock check lands almost exactly on b. Let it supply the thud.
      play(a, 'glass', .061, .914, -.27)
      play(a + .093, 'glass', .064, .685, .24)
      play(b - .073, 'felt', .082, 1.17, -.39)
      play(b - .045, 'felt', .071, 1.31, .36)
      play(b, 'cork', .104, .84, 0)
      play(c, 'skid', .041, 1.17, -.12)
      play(c, 'knock', .104, .77, -.28)
      play(c + .049, 'stamp', .105, 1.32, .17)
      if (mate) play(c + .088, 'knock', .074, .94, .42)
      break
    case 'water':
      // A sticky tap. One air lock climbs the pipe and bursts in two directions.
      play(a, 'hinge', .038, 1.59, -.32)
      play(a, 'knock', .087, 1.53, -.32)
      play(b, 'knock', .123, .72, -.16)
      play(b + .018, 'bubble', .083, .56, -.11)
      play(b + .086, 'bubble', .072, 1.11, .01)
      play(c, 'splash', .127, 1, .28)
      play(c + .017, 'splash', .091, 1.31, -.37)
      if (mate) play(c + .102, 'bubble', .065, 1.57, -.39)
      break
    case 'school':
      // The ruler flexes back off the desk. The register opens at the
      // very page everyone fears. The bell cuts the lesson short.
      play(a, 'knock', .153, 1.27, -.26)
      play(a + .016, 'clap', .094, 1.57, -.23)
      play(b, 'paper', .112, .97, .16)
      if (mate) play(b + .058, 'paper', .079, 1.49, -.09)
      play(b + .082, 'wood', .091, 1.25, -.16)
      play(c, 'bell', .108, mate ? 1.22 : 1.39, .31)
      break
    case 'photo':
      // A film advance. The first exposure is polite. The retake adds
      // a very large flash just in time to catch the rabbit ears.
      play(a, 'reel', .114, mate ? .94 : 1.34, -.27)
      play(b, 'shutter', .148, 1.22, .17)
      play(b, 'clap', .061, 1.42, .13)
      play(c, 'shutter', .162, mate ? .92 : 1.14, -.08)
      play(c + .009, 'clap', .126, 1.05, -.2)
      play(c + .024, 'cork', .074, 1.52, .27)
      break
    case 'pancake':
      // Hear the pan leave the hob, then lose the pancake overhead.
      // Nothing on the way back down. It's still up there.
      play(a, 'sizzle', .093, mate ? .85 : 1.13, -.31)
      play(b, 'air', .088, 1.21, -.18)
      play(b, 'knock', .085, 1.46, -.28)
      play(b, 'ascend', .02, mate ? 1.08 : 1.45, .12)
      play(c, 'splat', .146, mate ? .84 : 1, .25)
      play(c, 'wood', .123, .79, .21)
      break
  }
  return score
}
