import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from './mix'
import { shows } from './rehearsal'

// Stereo PCM to standard output for the local ffmpeg listening copy.
// Each excerpt gets the same gain and 200 milliseconds of separation.
const company = shows()
const clips: [id:typeof company[number]['id'],first:number,last:number][] = [
  ['mate-p',3.95,5],['mate-b',3.98,5],['mate-r',3.95,5],['mate-q',4.83,6],
  ['hatch',3.79,5],['double',.02,5],['quiet',3.93,5],['repeat',.03,1.72],
  ['repeat',4.04,6],['fifty',4,5],['bare',4,5],['resign',.05,3.95],
]
let offset = 0
const log:string[] = []
for(const [id,first,last] of clips) {
  const {beats,totalMs,mix} = company.find(s=>s.id===id)!
  const frame = (mark:number) => {
    const i = Math.floor(mark), b = beats[i]
    return Math.round(Hz*(b ? b.start+(mark-i)*b.duration : totalMs)/1000)
  }
  const src = stereo(mix(),0)
  const from = frame(first), length = frame(last)-from
  const frames = length+Hz*.2
  const data = Buffer.alloc(frames*4)
  for (let i=0;i<length;i++) {
    const gain = 3*Math.min(1,i/(Hz*.015),(length-i)/(Hz*.026))
    for(const [channel,tape] of src.entries()) {
      data.writeInt16LE(Math.round(gain*32767*(tape[i+from] ?? 0)),i*4+channel*2)
    }
  }
  log.push([Number((offset/Hz).toFixed(3)),id,first,last].join(' '))
  process.stdout.write(data)
  offset+=frames
}
log.push((offset/Hz).toFixed(3)+' seconds')
writeFileSync(new URL('./preview.log',import.meta.url),log.join('\n')+'\n')
