import type { clubBits } from '../ru-club'
import type { Cue, Delivery } from '../ru-stage-foley'
import { pawns } from './pawns'
import { minor } from './minor'
import { major } from './major'

// Delivery follows speaking order. Pan stays with seats A (left) and B
// (right) even when B starts. A mark of 1.25 is a quarter into the reply.
type Exchange = [[opening: Delivery, reply: Delivery], Cue, ...Cue[]]
export type SetOfSix = [Exchange,Exchange,Exchange,Exchange,Exchange,Exchange]
type Book = { [K in keyof typeof clubBits]: SetOfSix & { length:typeof clubBits[K]['length'] } }

export const clubSheets = { ...pawns, ...minor, ...major } satisfies Book
