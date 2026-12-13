import type { MoveSpec, Pose, Side } from './model'
import { ramp } from './motion'

export interface Scene {
  spec:MoveSpec
  p: Pose
  s: Side
  t: number
  offer: number
  meet: number
  reply: number
  react: number
  victim: boolean
}

export type Act = [name: string, perform: (scene: Scene) => void]

/** Leave room for the reaction before shrinking. As the base gets smaller
 * it can travel farther sideways without reaching a neighbouring piece. */
export function retire(p: Pose, t: number, start: number, end: number, side = 0) {
  const gone = ramp(t, start, end)
  p.side += side * (.36 * ramp(t, .5, start + .035) + .64 * gone)
  p.scale = 1 - gone
}
