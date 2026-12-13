// Run with node --import tsx work/critic-acoustics/clock.mjs from the project root.
// Only the output device is replaced. Score, preview transport and stereo mixer are the game's.
import {Foley} from '../foley/index.ts'
import {Hz} from '../foley/instruments.ts'
import {render} from '../foley/render.ts'
import {catalogue,staging,scriptsFor,linesFor} from '../../src/library/catalogue.ts'
import {takeTiming} from '../../src/game/capture.ts'
import {defaults} from '../../src/game/options.ts'
import {scoreMove} from '../foley/score.ts'
import {actionTime,captureWeight,clockTime,moveDuration,reactionDuration} from '../choreography/index.ts'
const device={createBuffer(count,n){const c=Array.from({length:count},()=>new Float32Array(n));return {getChannelData:i=>c[i]}}}
const f=new Foley()
f.context=device
let scheduled
f.play=s=>scheduled=s
function maxAt(score,sound){
  const clip=render(device,{hits:score.hits.filter(h=>h.sound===sound)},0)
  let max=0, frame=-Infinity
  for(let i=0;i<2;i++){
    const data=clip.getChannelData(i)
    for(let j=0;j<data.length;j++)if(Math.abs(data[j])>max){max=Math.abs(data[j]);frame=j}
  }
  return frame<0?'silent':Math.round(1000*frame/Hz)
}
const glove=[]
const swing=reactionDuration('slap')
for(const id of ['slap','slap-return'])for(const rate of [.25,.5,1,1.5])for(const from of [0,.37]){
  scheduled={hits:[]}
  f.preview(id,'p',swing,42,from,rate)
  const targetMs=Math.round(swing*(.422-from)/rate)
  const peakMs=maxAt(scheduled,'glove')
  glove.push({id,rate,from,targetMs,peakMs,drift:typeof peakMs==='number'?peakMs-targetMs:''})
}
console.table(glove)
const long=[]
let count=0
for(const style of ['court','festival','medieval','modern'])for(const c of catalogue(true).filter(c=>c.group==='captures')){
 const opts={...defaults(),style,language:true,cheeky:true}
 const {spec}=staging(c,42)
 for(const [i,s] of scriptsFor(c,opts).entries()){
  const lines=linesFor(c,opts,i), timing=takeTiming(spec,lines)
  if(!timing)continue
  count++
  const score=scoreMove(spec,timing.duration)
  const expected=timing.duration
  const actual=Math.round(score.seconds*1000)
  if(expected!==actual){
    const end=score.hits.findLast(h=>h.sound==='wood')
    long.push({style,id:c.id,row:i,clean:!s.cheeky&&!s.language&&!c.flirt,expected,actual,contactError:(actual-expected)/2,landingError:Math.round((actual-expected)*end.at/score.seconds),first:lines[0].text})
  }
 }
}
console.log('Two-line capture takes longer than the score', long.length,'/',count)
console.table(long)
const toast=[]
const clip=catalogue().find(c=>c.id==='nxn')
const spec=staging(clip,42).spec
const duration=takeTiming(spec,linesFor(clip,{...defaults(),style:'medieval'},42))?.duration??moveDuration(spec)
const timings=[.468,.525]
for(const rate of [.25,.5,1,1.5]){
 f.preview(spec,'n',duration,42,0,rate)
 const contact=scheduled.hits.filter(h=>h.sound==='glass')
 const notes=contact.map((h,i)=>({
   targetMs:Math.round(clockTime(timings[i],true)*duration/rate),
   peakMs:maxAt({hits:[h]},'glass'),
 }))
 toast.push({rate,tap1:notes[0].targetMs,peak1:notes[0].peakMs,tap2:notes[1].targetMs,peak2:notes[1].peakMs})
}
console.table(toast)
console.log('Close-up and slowdown on the live clock at '+duration+' ms, with full motion and auto zoom')
console.table([.02,.16,.32,clockTime(timings[0],true),.5,clockTime(timings[1],true),.84,.98].map(t=>({
  ms:Math.round(t*duration),
  action:+actionTime(t,true).toFixed(3),
  relativeSpeed:+((actionTime(t+.001,true)-actionTime(t-.001,true))/.002).toFixed(3),
  closeup:+captureWeight(t).toFixed(3)
})))
