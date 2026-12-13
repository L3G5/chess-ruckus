import type { Props } from '../props/frame'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'
import { kings } from './kings'

import {queueProps} from '../ru-queue/props'

/** Capture interludes keyed by mover and victim role. */
export const interludeProps: Record<string, Props> = {
  pp:queueProps, ...pawns, ...knights, ...bishops, ...rooks, ...queens, ...kings,
}
