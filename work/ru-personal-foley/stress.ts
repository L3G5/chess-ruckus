import { actors } from '../ru-finale-foley/mix'
import { shows,cues,ensemble } from './rehearsal'
import type { Cast } from './index'

let before = Infinity, after = Infinity, gap = Infinity, total=0
const voices = new Map<string,number>()
for(let seed=0;seed<64;seed++)for(const s of shows(seed,1.5)){
  const[a,b]=s.cast
  const alt=actors[seed]
  const role=(['b','n','q','r'] as const)[seed%4]
  const promotion=(v:typeof a)=>v.role==='p'?{...v,role}:v
  const casts:Cast[]=[s.cast,[a,alt],[promotion(a),promotion(b)]]
  for(const pair of casts){
    let prev=-1,last=-1
    for(const h of cues(s,pair)){
      before=Math.min(before,h.before)
      after=Math.min(after,h.after)
      if(!h.vocal)continue
      const space=h.onset-last
      if(!ensemble(s.id,h.mark,prev)){
        gap=Math.min(gap,space)
        if(space<10){
          const key=s.id+' '+pair.map(p=>p.name+'-'+p.role).join(' ')+' '+h.mark+' '+h.sound
          voices.set(key,Math.min(voices.get(key)??Infinity,space))
        }
      }
      last=Math.max(last,h.end)
      prev=h.mark
    }
    total++
  }
}
console.log('scores',total,'before',before,'after',after,'gap',gap,'overlaps',voices.size)
for(const [key,val] of voices)console.log(key,val.toFixed(1))
