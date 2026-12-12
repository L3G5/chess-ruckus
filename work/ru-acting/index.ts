import { anecdotes } from '../anekdot'
import { restPose, type Pose, type Side } from '../choreography/model'
import { beat, clamp, faceHeight, finish, random, wave } from '../choreography/motion'
import { listen, speak, type Actor, type Sketch } from './gestures'
import { perform } from './scenes'

const scripts = new Map<string, Sketch>(anecdotes.map(scene => [scene.id, scene]))

/**
 * Fixed marks. Set the bearing toward the other actor, with +1 on screen left.
 * "line" is zero-based. Each line may last a different number of seconds.
 * Adjacent line endpoints coincide exactly. The last frame holds the reaction.
 */
export function sketchPose(
  id: string, actor: Actor, line: number, t: number, side: Side, seed: number,
): Pose {
  const p = restPose()
  const scene = scripts.get(id)
  if (!scene || !Number.isInteger(line) || line < 0 || line >= scene.lines.length) return p
  const role = scene.pair[actor], partner = scene.pair[1 - actor]
  const time = line + (Number.isFinite(t) ? clamp(t) : 0)
  const end = scene.lines.length
  const index = Math.floor(time)
  // Keep the shoulders open to the audience. The head and hands do the rest.
  p.aim = 1
  p.yaw = side * (.275 - Math.PI / 2)
  p.headYaw = side * (role === 'n' ? .254 : .388)
  p.headPitch = .84 * (faceHeight[role] - faceHeight[partner])
  const breath = beat(time, 0, .32, end - .63, end)
  p.stretch += breath * .014 * wave(time, .697, random(seed, actor))
  p.headRoll += side * breath * .035 * wave(time, .459, random(seed, actor + 6))

  // Sample each actor on one shared clock. Only adjacent turns can overlap.
  for (let i = Math.max(0, index - 1); i <= Math.min(end - 1, index + 1); ++i) {
    const [speaker, cue] = scene.lines[i]
    const gesture = speaker === actor ? speak : listen
    gesture(p, role, side, cue, time - i, seed + 37 * i + actor * 53)
  }
  perform(scene, actor, p, side, time)
  return finish(p, role)
}
