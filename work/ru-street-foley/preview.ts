import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-finale-foley/mix'
import { shows } from './rehearsal'

// Local listening reel. Both passes have the same trim. The second
// pass uses the shorter board clock with the banter switch turned off.
const pcm:Buffer[] = []
const track:string[] = []
let first = 0, peak = 0
for (const voices of [true,false]) {
  const ms = voices ? 3600 : 2300
  const row = [0,2,1,2,1,0,1,2,1,1,2,0,2,1]
  for (const [i,take] of row.entries()) {
    const {id,mix,pair} = shows(42+i,ms,take)[i]
    const tape = stereo(mix(voices),0)
    const frames = (ms+200)*Hz/1000
    const data = Buffer.alloc(4*frames)
    for (const [channel,side] of tape.entries()) {
      for (let j=0;j<Math.min(frames,side.length);j++) {
        const x = side[j]*2.5
        peak = Math.max(peak,Math.abs(x))
        data.writeInt16LE(Math.round(x*32767),4*j+2*channel)
      }
    }
    pcm.push(data)
    track.push([(first/Hz).toFixed(2),id,voices ? 'duet' : 'mime',take,pair[0].name,pair[1].name].join(' '))
    first+=frames
  }
}

const header = Buffer.alloc(44)
header.write('RIFF')
header.writeUInt32LE(36+first*4,4)
header.write('WAVEfmt ',8)
header.writeUInt32LE(16,16)
header.writeUInt16LE(1,20)
header.writeUInt16LE(2,22)
header.writeUInt32LE(Hz,24)
header.writeUInt32LE(Hz*4,28)
header.writeUInt16LE(4,32)
header.writeUInt16LE(16,34)
header.write('data',36)
header.writeUInt32LE(first*4,40)
writeFileSync(new URL('./preview.wav',import.meta.url),Buffer.concat([header,...pcm]))
console.log(track.join('\n'))
console.log((first/Hz).toFixed(2)+' seconds, 2.5x gain, sample peak '+(20*Math.log10(peak)).toFixed(2)+' dBFS')
