import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-finale-foley/mix'
import { shows } from './rehearsal'

// One exchange per situation, then the identical performances in mime.
// Pass --full to hear every row. Output raw 24 kHz stereo PCM for FFmpeg.
const selection = new Set([
  'twins/2','chain/3','mirror/4','rim/0','stable/2','fianchetto/4',
  'pin/4','battery/3','connected/1','openFile/2','opposition/5','early/5',
])
let frame = 0
const track:string[] = []
for(const voices of [true,false]) for(const {id,pair,ms,mix} of shows()){
  if(!selection.has(id) && !process.argv.includes('--full'))continue
  const channels = stereo(mix(voices),0)
  const count = Math.round(Hz*ms/1000)
  const pcm = Buffer.alloc(4*(count+.16*Hz))
  for(const [i,side] of channels.entries())for(let j=0;j<count;j++){
    pcm.writeInt16LE(Math.round((side[j]??0)*32767*3),4*j+2*i)
  }
  track.push([(frame/Hz).toFixed(3),id,voices?'duet':'mime',pair[0].name,pair[1].name].join(' '))
  process.stdout.write(pcm)
  frame += pcm.length/4
}
track.push((frame/Hz).toFixed(3)+' seconds')
writeFileSync(new URL('./preview.log',import.meta.url),track.join('\n')+'\n')
