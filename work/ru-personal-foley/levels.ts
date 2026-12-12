import { levels, stereo } from '../ru-finale-foley/mix'
import { excerpt } from '../foley/score'
import { shows, cues, db, eras, ensemble } from './rehearsal'

const selection = eras.filter(e=>process.argv.includes(e))
const which = selection.length ? selection : eras
const full = process.argv.includes('--full')
const f = (x:number)=>db(x).toFixed(2)
const median = (x:number[])=>x.sort((a,b)=>a-b)[Math.floor(x.length/2)]
let minHead=Infinity,minTail=Infinity,shortestBreak=Infinity
const problems = new Map<string,number>()
const check = (key:string, value:number, min:number)=>{
  if(value<min)problems.set(key,Math.min(problems.get(key)??Infinity,value))
}
for (let seed=0;seed<(full?128:20);seed++) for(const show of shows(seed,1.5,which)){
  const last = [0,0,0]
  let previous = -1
  for(const h of cues(show)){
    minHead=Math.min(minHead,h.before)
    minTail=Math.min(minTail,h.after)
    const key=show.id+' '+h.mark+' '+h.sound+' '
    check(key+'before',h.before,24)
    check(key+'after',h.after,109)
    if(h.vocal){
      const gap=h.onset-last[h.i]
      const together = ensemble(show.id,h.mark,previous)
      previous = h.mark
      last[h.i]=Math.max(last[h.i],h.end)
      if (together)continue
      shortestBreak=Math.min(shortestBreak,gap)
      check(show.id+' '+h.i+' '+h.sound+' voice gap',gap,12)
    }
  }
}
for(const [key,val] of problems) console.log(key, val.toFixed(2))
console.log('Shortest onset, tail clearance, voice gap in ms', minHead,minTail,shortestBreak)
const pattern = new Map<string,string>()
for(const s of shows(42,1,which)){
  const sequence = s.mix(false).hits.map(h=>h.sound).join(' ')
  const earlier = pattern.get(sequence)
  if(earlier)console.log('same sequence',sequence,earlier,s.id)
  pattern.set(sequence,s.id)
}
console.log('Different prop sequences',pattern.size)
for (const voices of [true,false]) for(const speed of (full ? [1,1.5,'board'] as const : [1.5] as const)){
  const rows: (ReturnType<typeof levels> & {id:string,seed:number,pan:number,replyTail:number})[] = []
  for (let seed=42;seed<(full?48:43);seed++) for(const show of shows(seed,speed,which)){
    const score=show.mix(voices)
    for(const pan of (full?[-1,0,1]:[0])){
      const result = levels(stereo(score,pan),show.ms)
      const reply = show.beats[1]
      const scene = excerpt(score,0,reply.start+reply.duration)
      const decay=levels(stereo(scene,pan),reply.start+reply.duration)
      if(!full)console.log(show.id.padEnd(18),voices?'voice':'props','peak',f(result.peak),'rms',f(result.rms))
      rows.push({id:show.id,seed,pan,...result,replyTail:decay.tail})
    }
  }
  console.log('Speed',speed,'voices',voices,'renders',2*rows.length,'median RMS',f(median(rows.map(r=>r.rms))))
  for(const k of ['peak','tail','replyTail','rms'] as const){
    rows.sort((a,b)=>a[k]-b[k])
    const fmt=(r:typeof rows[number])=>[r.id,r.seed,r.pan,f(r[k])].join(' ')
    console.log(k,'lowest',fmt(rows[0]),'highest',fmt(rows.at(-1)!))
  }
}
