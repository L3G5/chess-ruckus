import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-stage-foley/rehearsal'
import { shows } from './rehearsal'

// Each excerpt keeps its original relative level and actual line spacing.
// This listening copy is independent of the runtime instrument cache.
const company = shows()
const excerpts: [id:string, from:number, to:number][] = [
  ['compartment',1.91,3.53],
  ['portrait',3.08,4.92],
  ['promotion',.1,1.66],
  ['pony',2.95,4.47],
  ['snooze',2,3.79],
  ['cough',2.75,3.89],
  ['shuttle',3.99,6],
  ['mirror',4.94,7],
]
const tracks: Buffer[] = []
let frames = 0
for (const [id,from,to] of excerpts) {
  const {mix,totalMs,beats} = company.find(s => s.id === id)!
  const channels = stereo(mix(),0)
  const frame = (mark:number) => {
    const i = Math.floor(mark)
    const ms = i < beats.length ? beats[i].start + beats[i].duration*(mark-i) : totalMs
    return Math.round(ms*Hz/1000)
  }
  const start = frame(from)
  const length = frame(to)-start
  const track = Buffer.alloc((length+Math.round(Hz*.19))*4)
  for (const [channel,samples] of channels.entries()) {
    for (let i=0;i<length;i++) {
      const fade = Math.min(1,i/(Hz*.014),(length-i)/(Hz*.032))
      const value = Math.round((samples[start+i] ?? 0)*fade*3*32767)
      track.writeInt16LE(value,4*i+2*channel)
    }
  }
  console.log((frames/Hz).toFixed(2),id,from,to)
  frames += track.length / 4
  tracks.push(track)
}
const header = Buffer.alloc(44)
header.write('RIFF')
header.writeUInt32LE(36+frames*4,4)
header.write('WAVEfmt ',8)
header.writeUInt32LE(16,16)
header.writeUInt16LE(1,20)
header.writeUInt16LE(2,22)
header.writeUInt32LE(Hz,24)
header.writeUInt32LE(Hz*4,28)
header.writeUInt16LE(4,32)
header.writeUInt16LE(16,34)
header.write('data',36)
header.writeUInt32LE(frames*4,40)
writeFileSync(new URL('./preview.wav',import.meta.url),Buffer.concat([header,...tracks]))
