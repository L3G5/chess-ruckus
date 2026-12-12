import type { Props } from '../props/frame'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'
import { kings } from './kings'

/** Capture interludes keyed by mover and victim role. The queue and antenna are pure mime. */
export const interludeProps: Record<string, Props> = {
  ...pawns, ...knights, ...bishops, ...rooks, ...queens, ...kings,
}
