import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-stage-foley/rehearsal'
import { scoreSerial } from './index'
import { takes } from './rehearsal'

// Keep the same performer over all three appearances, change take seeds.
// The game generates each cue directly and does not load the listening copy.
const clips = takes.filter(({id,moment}) =>
  ['crumbs','china','dog','parrot'].includes(id) &&
  (moment === 'setup' || moment === 'middle' || moment === (id==='parrot' ? 'check' : 'move')))
const frames = Math.round(Hz*2.1)
const framesTotal = clips.length*frames
const wav = Buffer.alloc(44+framesTotal*4)
wav.write('RIFF')
wav.writeUInt32LE(36+framesTotal*4,4)
wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20)
wav.writeUInt16LE(2,22)
wav.writeUInt32LE(Hz,24)
wav.writeUInt32LE(Hz*4,28)
wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34)
wav.write('data',36)
wav.writeUInt32LE(framesTotal*4,40)
clips.forEach(({id,moment,performer}, index) => {
  const actor = performer(42)
  const channels = stereo(scoreSerial(id,moment,42+index*11,actor,1900),0)
  console.log((index*frames/Hz).toFixed(2),actor.name,id,moment)
  for (const [i,track] of channels.entries()) {
    for (let j=0; j<Math.min(frames,track.length); j++)
      wav.writeInt16LE(Math.round(32767*3*track[j]),44+4*(index*frames+j)+2*i)
  }
})
writeFileSync(new URL('./preview.wav',import.meta.url),wav)
