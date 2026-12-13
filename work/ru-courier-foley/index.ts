import type { courierBits } from '../ru-couriers'
import type { Cue, Delivery } from '../ru-stage-foley'
import { deliveries } from './deliveries'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'

// Voices follow the script. Positions follow the guest (left) and king
// (right) even when the king speaks first. 1.25 is a quarter into the reply.
type Exchange = [[opening: Delivery, reply: Delivery], Cue, ...Cue[]]
export type Book = { [K in keyof typeof courierBits]: Exchange[] & { length: typeof courierBits[K]['length'] } }

export const courierSheets = {
  deliverAgain: deliveries.deliverAgain, ...pawns, ...knights, ...bishops, ...rooks, ...queens,
  crownBack: deliveries.crownBack,
} satisfies Book
