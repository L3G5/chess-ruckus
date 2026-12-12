import { restPose, type Pose, type Side } from '../choreography/model'
import { Actor, type Duet, type Seat } from './actor'
import { blink, keeper, ladushki, pillow, rocker, snowball, string } from './pawns'
import { bublik, drum, frog, marks, puppet, whirligig, yawn } from './royals'

const pawns: Record<string, Duet> = { snowball, string, keeper, rocker, pillow, blink, ladushki }
const royals: Record<string, Duet> = { marks, bublik, frog, drum, puppet, whirligig, yawn }

/** Seat 0 initiates, seat 1 answers. Pass the sign of each actor's bearing
 * as side, and use the bearing itself in Figure.pose. t spans the whole bit. */
export function streetPose(id: string, seat: Seat, t: number, side: Side, seed: number): Pose {
  if (!(t > 0 && t < 1) || (seat !== 0 && seat !== 1)) return restPose()
  const queen = Object.hasOwn(royals, id)
  if (!queen && !Object.hasOwn(pawns, id)) return restPose()
  const a = new Actor(seat, t, side, seed)
  const act = queen ? royals[id] : pawns[id]
  act(a)
  return a.finish(queen && seat === 1)
}
