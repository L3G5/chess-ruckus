import { accent, ramp } from '../choreography/motion'

// All lengths are in board squares. The keeper's fist is the origin of
// the upright. The horse's foot rests on the flat pad near the far end.
export const latch = .279, step = .390, release = .545, land = .749
export const post = .951, grip = .607, reach = .212, across = .375
export const seat = .805, rail = .087, handle = .049, arcAngle = 2.48

export function gate(t:number) {
  const loaded = accent(t, step, .416, .468)
  const kick = accent(t, .482, .519, release)
  const recoil = accent(t, latch, .293, .317)
  const height = grip - .069 * loaded - .046 * kick - .055 * recoil
  const stretch = 1 - .104 * loaded - .069 * kick - .081 * recoil
  const ride = ramp(t, .412, release)
  const turn = arcAngle * ride + 5.76 * ramp(t, release, .644) - .757 * ramp(t, .644, .692)
  return {height,stretch,turn,ride,loaded,kick}
}
