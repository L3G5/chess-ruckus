import type { Act } from '../choreography/duet'
import type { Pose, Role } from '../choreography/model'
import { interludes } from '../ru-captures'

export type Row = Record<Exclude<Role, 'k'>, Act>

export function act(pair: keyof typeof interludes, play: Act[1]): Act {
  return [interludes[pair].title[1], play]
}

// Align the hands along the move axis, then let the audience see the reaction.
export function face(p: Pose, amount: number) {
  p.aim += (1 - p.aim) * amount
}
