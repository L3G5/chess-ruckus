import {load} from './harness.mjs'
import {counts} from './stats.mjs'
const compact=({id,when,gap,who})=>[id.split('.').slice(1).map((v,i)=>i===0?v[0]:v).join(''),when,gap,who].join(' ')
const summaries=[]
for(const key of process.argv.slice(2)){
  const {meta,result}=counts(load('sweep-'+key))
  const data={key,n:meta.length,events:result.total.events,deep:result.total.deep}
  for(const label of ['offer','swap','leave','next']){
    const k=meta.filter(m=>m[label]).map(m=>({...m[label],id:m.id})).sort((a,b)=>a.gap-b.gap)
    if(k.length)data[label]=compact(k[0])
  }
  data.head=result.total.heads
  summaries.push(data)
}
console.table(summaries)
