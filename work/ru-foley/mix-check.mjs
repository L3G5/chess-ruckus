import { writeFileSync } from 'node:fs'
import { Score,scoreMove } from '../foley/score.ts'
import { render } from '../foley/render.ts'
import { Hz } from '../foley/instruments.ts'
import { moveDuration } from '../choreography/index.ts'
import { scoreInterlude } from './index.ts'
import { interludes } from '../ru-captures/index.ts'

const offline = {createBuffer(n,len){
  const tracks = Array.from({length:n},()=>new Float32Array(len))
  return {getChannelData:i=>tracks[i]}
}}
const db=x=>(20*Math.log10(x)).toFixed(1).padStart(5)
const tracks=[]
for (const key of Object.keys(interludes)) {
  const [role,captured]=key
  const distance = role==='n'?Math.sqrt(5):['p','b'].includes(role)?Math.SQRT2:1
  const spec={role,captured,distance,seed:43,interlude:true}
  const duration=moveDuration(spec)
  const s=new Score(spec.seed,duration/1000)
  scoreInterlude(s,role,captured,.143)
  const full=scoreMove(spec,duration)
  const mix=which=>{
    const clip=render(offline,which,0)
    const a=clip.getChannelData(0),b=clip.getChannelData(1)
    return a.map((v,i)=>(v+b[i])*.5)
  }
  const raw=mix(s),both=mix(full)
  let peak=0,energy=0,all=0
  for(const x of raw){ peak=Math.max(peak,Math.abs(x)); energy+=x*x }
  for(const x of both)all+=x*x
  console.log(key, 'solo peak',db(peak), 'RMS/second',db(Math.sqrt(energy/Hz)), 'solo/mix',db(Math.sqrt(energy/all)))
  if(process.argv.slice(2).includes(key)) tracks.push(both,new Float32Array(Hz*.18))
}
if(tracks.length){
  const count=tracks.reduce((sum,row)=>sum+row.length,0)
  const wav=Buffer.alloc(44+count*2)
  wav.write('RIFF',0);wav.writeUInt32LE(count*2+36,4);wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(Hz,24);wav.writeUInt32LE(Hz*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34)
  wav.write('data',36);wav.writeUInt32LE(count*2,40)
  let i=44
  for(const mono of tracks)for(const x of mono){
    wav.writeInt16LE(Math.max(-32767,Math.min(Math.round(x*65534),32767)),i)
    i+=2
  }
  writeFileSync('work/ru-foley/preview.wav',wav)
}
