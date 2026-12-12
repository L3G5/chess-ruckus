import type { BotRequest } from './bot'
import { bestMove } from './search'

self.onmessage = (event: MessageEvent<BotRequest>) => {
  const { position, level, options } = event.data
  self.postMessage(bestMove(position, level, options))
}
