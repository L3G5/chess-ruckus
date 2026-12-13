import {load} from './harness.mjs'
for(const key of process.argv.slice(2)){
  const m={}
  for(const {meta,at} of load('sweep-'+key)){
    if(!meta||!at)continue
    for(const f of at)for(const k of ['first','second']){
      if(!f[k]?.faces)continue
      f[k].faces.forEach((d,i)=>{
        const label=[meta.style,k,i?'hits queen':'hits pawn'].join(' ')
        if(!m[label]||d<m[label].d)m[label]={d,who:meta.seat+meta.seed,when:f.t}
      })
    }
  }
  console.log(key)
  console.table(m)
}
