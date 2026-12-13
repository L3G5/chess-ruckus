import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {ties} from '../russian-comedy/ties.ts'
import {scoreTie} from './index.ts'
import {stereo,levels} from '../ru-finale-foley/mix.ts'
import {Hz} from '../foley/instruments.ts'
import {reactionDuration} from '../choreography/reactions.ts'
const folder='work/ru-tie-foley/.cache/'
mkdirSync(folder,{recursive:true})
const seconds=Number(process.env.SECONDS_PER_TIE||reactionDuration('draw')/1000)
const seed=Number(process.env.TAKE||42)
const keys=process.argv.slice(2)
const parts=[]
for(const {key} of ties){
  if(keys.length&&!keys.includes(key))continue
  const channels=stereo(scoreTie(key,seed,seconds),0)
  const output=new Float32Array(2*(Math.max(Math.ceil(seconds*Hz),channels[0].length)+Math.round(.2*Hz)))
  channels.forEach((a,s)=>a.forEach((v,i)=>output[i*2+s]=v))
  console.log(key,levels(channels,Math.round(seconds*1000)))
  parts.push(Buffer.from(output.buffer))
}
execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(Hz),'-ac','2','-i','pipe:0',
  '-codec:a','pcm_s16le',folder+'listen.wav'],{input:Buffer.concat(parts)})
