import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-finale-foley/mix'
import type { VariantId } from '../russian-comedy/variants'
import { shows } from './rehearsal'

// Start just before the payoff of each scene. A second pass plays the
// identical passages without voices. Pipe the raw 24 kHz stereo PCM to FFmpeg.
const first:Record<VariantId,number> = {
  'postcard-pawn':3,'postcard-knight':3,'postcard-bishop':3,'postcard-rook':2,
  'postcard-queen':3,'postcard-again':3,
  'house-king':2,'house-rook':3,'house-swap':5,'house-across':2,'house-long':1,'house-standard':4,
}
let frame=0
const track:string[]=[]
for(const voices of [true,false])for(const {id,pair,beats,ms,mix} of shows()){
  const data=stereo(mix(voices),0)
  const mark=process.argv.includes('--full') ? 0 : first[id]
  const start=Math.round(Hz*beats[mark].start/1000)
  const count=Math.round(Hz*ms/1000)-start
  const pcm=Buffer.alloc(4*(count+.16*Hz))
  for(const [i,side] of data.entries()) {
    for(let j=0;j<count;j++){
      const gain=3*Math.min(1,j/(Hz*.012),(count-j)/(Hz*.025))
      pcm.writeInt16LE(Math.round((side[j+start]??0)*32767*gain),4*j+2*i)
    }
  }
  track.push([(frame/Hz).toFixed(3),id,mark,voices?'duet':'mime',pair[0].name,pair[1].name].join(' '))
  process.stdout.write(pcm)
  frame+=pcm.length/4
}
track.push((frame/Hz).toFixed(3)+' seconds')
writeFileSync(new URL('./preview.log',import.meta.url),track.join('\n')+'\n')
