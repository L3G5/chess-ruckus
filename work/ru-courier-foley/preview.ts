import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { stereo } from '../ru-finale-foley/mix'
import { scoreLive } from '../ru-stage-foley'
import { liveSequence } from '../russian-comedy/stories'
import { shows } from './rehearsal'

// Place the earlier exchange immediately before the return with the same cast.
// Write 24 kHz stereo signed 16-bit PCM, with a separate cue list.
const first = shows()
const selected = [
  'deliverAgain/7','arrivalP/5','repeatP/5','entryCheckP/1',
  'arrivalN/3','repeatN/3','entryCheckN/3',
  'arrivalB/1','repeatB/1','entryCheckB/5',
  'arrivalR/3','repeatR/3','entryCheckR/5',
  'arrivalQ/0','repeatQ/0','entryCheckQ/3','crownBack/5',
]
const order = process.argv.includes('--full') ? first.flatMap(({id,key}) =>
  key.startsWith('repeat') ? [] : key.startsWith('arrival') ? [id,id.replace('arrival','repeat')] : [id]) : selected
const program = order.flatMap(id=>{
  const show = first.find(s=>s.id===id)!
  if(show.key!=='deliverAgain')return [show]
  const {row,seed,pair}=show
  const {beats,duration:ms}=liveSequence('deliver',row)
  const mix=(voices=true)=>scoreLive('deliver',row,seed,beats,pair,ms,voices)
  return [{...show,id:'deliver/'+row,beats,ms,mix},show]
})
let frame=0
const list:string[]=[]
for(const voices of [true,false]) for(const {id,pair,ms,mix} of program){
  const channels=stereo(mix(voices),0)
  const count=Math.round(Hz*ms/1000)
  const pcm=Buffer.alloc(4*(count+.15*Hz))
  for(const [i,side] of channels.entries())for(let j=0;j<count;j++){
    pcm.writeInt16LE(Math.round((side[j]??0)*32767*3),4*j+2*i)
  }
  list.push([(frame/Hz).toFixed(3),id,voices?'duet':'mime',pair[0].name,pair[1].name].join(' '))
  process.stdout.write(pcm)
  frame+=pcm.length/4
}
list.push((frame/Hz).toFixed(3)+' seconds')
writeFileSync(new URL('./preview.log',import.meta.url),list.join('\n')+'\n')
