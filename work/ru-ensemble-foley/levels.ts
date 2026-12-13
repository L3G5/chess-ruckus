import { moveDuration, reactionDuration, type MoveSpec } from '../choreography'
import { Hz } from '../foley/instruments'
import { scoreCue, scoreMove } from '../foley/score'
import { ensembleTakes } from '../ru-ensemble'
import { levels, stereo } from '../ru-finale-foley/mix'
import { scoreEnsemble } from './index'

const db = (x: number) => (20 * Math.log10(x)).toFixed(2)
const full = process.argv.includes('--full')
const seeds = full ? 48 : 4
const pans = full ? [-.72, 0, .72] : [0]
const moves: Omit<MoveSpec, 'seed'>[] = [
  {role:'q',distance:3}, {role:'n',distance:2.24,captured:'q'},
  {role:'r',distance:0,special:'drop'}, {role:'p',distance:1,special:'promotion',promotion:'n'},
]

for (const kind of ['check', 'mate', 'win'] as const) {
  const mate = kind !== 'check'
  const duration = reactionDuration(mate ? 'mate' : 'check')
  for (const [take, {id}] of ensembleTakes.entries()) {
    let renders = 0, peak = 0, tail = 0, mixed = 0, loudest = 0, quietest = Infinity
    let delta = 0
    for (let seed = 0; seed < seeds; seed++) {
      const ms = duration * (seed % 2 ? .71 : 1)
      const stock = scoreCue(kind, 'k', seed + 37, ms < duration)
      const spec = {...moves[seed % moves.length],seed}
      const moveMs = Math.round(moveDuration(spec) * (ms < duration ? .55 : 1.28))
      const move = scoreMove(spec, moveMs)
      const board = scoreEnsemble(take, mate, seed, ms)
      for (const pan of pans) {
        // Include the part of the previous move still ringing at landing.
        const through = stereo(move, pan)
        const result = stereo(stock, 0)
        const layer = stereo(board, 0)
        const start = Math.round(Hz * moveMs / 1000)
        let before = 0, after = 0
        for (const side of [0,1]) {
          const n = Math.max(through[side].length - start, result[side].length, layer[side].length)
          for (let i = 0; i < n; i++) {
            const x = (through[side][i + start] ?? 0) + (result[side][i] ?? 0)
            const y = x + (layer[side][i] ?? 0)
            before += x * x
            after += y * y
            mixed = Math.max(mixed, Math.abs(y))
          }
        }
        delta = Math.max(delta, Math.sqrt(after / before))
        renders++
      }
      for (const rate of [.25,.5,1,1.5,2]) {
        const preview = scoreEnsemble(take, mate, seed, duration)
        for (const hit of preview.hits) hit.at /= rate
        const values = levels(stereo(preview, 0), duration / rate)
        peak = Math.max(peak, values.peak)
        tail = Math.max(tail, values.tail)
        if (rate === 1) {
          quietest = Math.min(quietest, values.rms)
          loudest = Math.max(loudest, values.rms)
        }
        renders++
      }
    }
    console.log(kind.padEnd(5),id.padEnd(7),renders,'renders',
      '1× RMS',db(quietest),db(loudest),'preview peak',db(peak),'tail',db(tail),
      'live peak',db(mixed),'max increase',db(delta))
  }
}
