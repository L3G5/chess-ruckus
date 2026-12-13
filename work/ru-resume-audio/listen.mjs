// Render the actual quiet moves and captures in the selected order. A common level and
// a short rest between takes make it easier to spot a missing arrival.
import {mkdirSync,writeFileSync} from 'node:fs'
import {captureName,moveDuration,moveName} from '../choreography/index.ts'
import {availableClips,staging} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import {Hz} from '../foley/instruments.ts'
import {scoreMove} from '../foley/score.ts'
import {stereo} from '../ru-finale-foley/mix.ts'
import assert from 'node:assert/strict'
const dir=(process.env.LISTEN_DIR||'work/ru-resume-audio/.cache')+'/'
mkdirSync(dir,{recursive:true})
const seed=Number(process.env.TAKE||42)
const names=process.argv.slice(2)
const clips=availableClips(defaults()).filter(x=>x.group==='moves'||names.length&&x.group==='captures')
const parts=[]
let total=0
const sampleRate=Hz,frames=2
for(const name of names.length?names:clips.map(c=>c.id)){
  const c=clips.find(c=>c.id===name)
  assert.ok(c,'Select a move such as n6, p10 or kxq')
  const {spec}=staging(c,seed)
  if(process.env.STRAIGHT)spec.slow=false
  const ms=moveDuration(spec)*Number(process.env.LENGTH||1)
  const score=scoreMove(spec,ms)
  const land=score.hits.findLast(h=>h.sound==='wood')?.at??0
  const sound=stereo(score,0)
  const frames0=Math.ceil(sampleRate*Math.max(ms/1000,sound[0].length/Hz))
  const out=Buffer.alloc((frames0+Math.round(sampleRate*.18))*frames*2)
  let peak=0,arrival=0
  for(let i=0;i<sound[0].length;i++)for(let ch=0;ch<2;ch++){
    const x=sound[ch][i]
    peak=Math.max(peak,Math.abs(x))
    if(i>=Hz*land&&i<Hz*(land+.1))arrival=Math.max(arrival,Math.abs(x))
    assert.ok(Math.abs(x)<.8,name)
    out.writeInt16LE(Math.round(x*32767),4*i+2*ch)
  }
  assert.ok(peak>.02&&arrival>.02)
  console.log((total/4/Hz).toFixed(2),c.id,Math.round(20*Math.log10(peak)),Math.round(20*Math.log10(arrival)),captureName(spec)??moveName(spec))
  total+=out.length
  parts.push(out)
}
const h=Buffer.alloc(44)
h.write('RIFF');h.writeUInt32LE(36+total,4);h.write('WAVEfmt ',8)
h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22)
h.writeUInt32LE(Hz,24);h.writeUInt32LE(4*Hz,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34)
h.write('data',36);h.writeUInt32LE(total,40)
writeFileSync(dir+'listen.wav',Buffer.concat([h,...parts]))
