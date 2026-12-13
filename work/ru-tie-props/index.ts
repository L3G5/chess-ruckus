import type { Group } from 'three'
import type { Routine } from '../ru-ensemble-props/marks'
import type { tieBits } from '../ru-ties'
import { roller } from './roller'
import { record } from './record'
import { cake } from './cake'
import { purse } from './purse'

export const tieProps = {
  stalemate: roller,
  threefold: record,
  'fifty-move': cake,
  insufficient: purse,
} satisfies Record<keyof typeof tieBits, (root:Group)=>Routine>
