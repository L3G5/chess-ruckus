import { writeFileSync } from 'node:fs'
import { reactionDuration } from '../choreography'
import { Hz } from '../foley/instruments'
import { scoreCue } from '../foley/score'
import { ensembleTakes } from '../ru-ensemble'
import { stereo } from '../ru-finale-foley/mix'
import { scoreEnsemble } from './index'

// 24 kHz signed stereo PCM for listening. First the props in isolation,
// then the same performances with the normal game signals underneath.
let frame = 0
const cueList: string[] = []
for (const mixed of [false,true]) {
  for (const [take,scene] of ensembleTakes.entries()) for (const mate of [false,true]) {
    const kind = mate ? 'mate' : 'check'
    const ms = reactionDuration(kind)
    const score = scoreEnsemble(take, mate, 42 + take, ms)
    if (mixed) score.hits.push(...scoreCue(kind,'k',118 + take).hits)
    const channels = stereo(score,0)
    const count = Math.round(Hz * (score.seconds + .35))
    const pcm = Buffer.alloc(4 * count)
    for (const [i,side] of channels.entries()) for (let j = 0; j < count; j++)
      pcm.writeInt16LE(Math.round((side[j] ?? 0) * 32767 * 2), 4*j + 2*i)
    cueList.push([(frame / Hz).toFixed(3), mixed ? 'game' : 'props', scene.id, kind].join(' '))
    process.stdout.write(pcm)
    frame += count
  }
}
writeFileSync(new URL('./preview.log', import.meta.url), cueList.join('\n') + '\n')
