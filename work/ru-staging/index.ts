import type { Act } from '../choreography/duet'
import type { Role } from '../choreography/model'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'
import { kings } from './kings'

export const interludeActs: Record<Role, Record<Exclude<Role, 'k'>, Act>> = {
  p: pawns, n: knights, b: bishops, r: rooks, q: queens, k: kings,
}
