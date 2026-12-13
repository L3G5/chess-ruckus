import type { courierBits } from '../ru-couriers'
import type { courierTitles } from '../ru-couriers/titles'
import { Actor } from '../ru-club-acting/actor'
import type { Mark } from '../ru-live-acting/marks'

export type Courier = keyof typeof courierTitles
type Safe = Exclude<Mark, 'finger'>
type Take = readonly [
  readonly [opening:Safe, listening:Safe, answer:Safe, reaction:Safe],
  action:(a:Actor) => void,
]
export type Scenes<K extends Courier> = {
  [S in K]: readonly Take[] & { length:typeof courierBits[S]['length'] }
}
export type { Actor }
