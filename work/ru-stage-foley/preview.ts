import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { programs, stereo } from './rehearsal'

// Audition the same excerpts at the same relative level. Offsets in the log
// are for the listening copy only. The runtime synthesizes each clip directly.
const shows = programs(42)
const excerpts: [id:string, start:number, end:number][] = [
  ['quiet-hours',2,3.7],
  ['lights-out',1.88,3.38],
  ['castle/4',.01,1.78],
  ['market-day',3.91,5.99],
  ['pas-de-deux',.98,2.15],
  ['pas-de-deux',4,5],
]
const tracks: Buffer[] = []
let samples = 0
for (const [id, start, end] of excerpts) {
  const {beats,mix,totalMs} = shows.find(s => s.id === id)!
  const score = mix()
  const frame = (mark:number) => {
    const i = Math.floor(mark)
    const ms = i < beats.length ? beats[i].start + (mark-i)*beats[i].duration : totalMs + 150
    return Math.round(ms*Hz/1000)
  }
  const [left,right] = stereo(score,0)
  const from = frame(start)
  const length = frame(end)-from
  const track = Buffer.alloc((length + Math.round(.27*Hz))*4)
  for (let i=0; i<length; i++) {
    const fade = Math.min(1,i/(Hz*.024),(length-i)/(Hz*.041))
    const scale = 32767 * 2 * fade
    track.writeInt16LE(Math.round(scale*(left[from+i] ?? 0)),4*i)
    track.writeInt16LE(Math.round(scale*(right[from+i] ?? 0)),4*i+2)
  }
  console.log((samples/Hz).toFixed(2),id,'from',start,'to',end)
  tracks.push(track)
  samples += track.length/4
}
const header = Buffer.alloc(44)
header.write('RIFF')
header.writeUInt32LE(36+samples*4,4)
header.write('WAVEfmt ',8)
header.writeUInt32LE(16,16)
header.writeUInt16LE(1,20)
header.writeUInt16LE(2,22)
header.writeUInt32LE(Hz,24)
header.writeUInt32LE(Hz*4,28)
header.writeUInt16LE(4,32)
header.writeUInt16LE(16,34)
header.write('data',36)
header.writeUInt32LE(samples*4,40)
writeFileSync(new URL('./preview.wav',import.meta.url),Buffer.concat([header,...tracks]))
