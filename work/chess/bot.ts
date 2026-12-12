import type { Bot, Level, Move, Position, SearchOptions } from './types'

export interface BotRequest {
  position: Position
  level: Level
  options: SearchOptions
}

interface Job {
  request: BotRequest
  resolve: (move: Move | null) => void
  reject: (error: unknown) => void
}

/**
 * One reusable module worker per active board. Terminating a stale worker
 * interrupts a synchronous search even when a new game begins mid-thought.
 */
export function createBot(): Bot {
  let worker: Worker | undefined
  let active: Job | undefined
  let disposed = false
  let unsupported = typeof Worker === 'undefined'

  function stopWorker() {
    worker?.terminate()
    worker = undefined
  }

  function cancel() {
    if (!active) return
    const job = active
    active = undefined
    stopWorker()
    job.resolve(null)
  }

  async function fallback(job: Job) {
    // A local, short search keeps play possible in worker-restricted browsers.
    stopWorker()
    unsupported = true
    try {
      const { bestMove } = await import('./search')
      if (active !== job) return
      const { position, level, options } = job.request
      const move = bestMove(position, level, { ...options, timeMs: Math.min(90, options.timeMs ?? 90) })
      active = undefined
      job.resolve(move)
    } catch (error) {
      if (active !== job) return
      active = undefined
      job.reject(error)
    }
  }

  return {
    choose(position, level, options = {}) {
      cancel()
      if (disposed) return Promise.resolve(null)
      return new Promise((resolve, reject) => {
        const job = { request: { position, level, options }, resolve, reject }
        active = job
        if (unsupported) {
          void fallback(job)
          return
        }
        try {
          worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
          worker.onmessage = (event: MessageEvent<Move | null>) => {
            if (active !== job) return
            active = undefined
            resolve(event.data)
          }
          worker.onerror = event => {
            event.preventDefault()
            if (active === job) void fallback(job)
          }
          worker.postMessage(job.request)
        } catch {
          void fallback(job)
        }
      })
    },
    cancel,
    dispose() {
      disposed = true
      cancel()
      stopWorker()
    },
  }
}
