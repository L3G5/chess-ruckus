import {load} from './harness.mjs'
const rows=[]
for(const key of process.argv.slice(2)){
  const a=load('sweep-'+key),res={key}
  for(const k of ['first','second'])for(const [part,h] of [['other',-1],['pawn',0],['queen',1]]){
    const rows=a.flatMap(({at,meta})=>at.flatMap(f=>f[k]?[{d:h<0?f[k].others.gap:f[k].faces?.[h],where:[meta.style[0],meta.seat,meta.seed,' ',f.t].join('')}]:[]))
    const m=rows.sort((a,b)=>a.d-b.d)[0]
    if(m)res[k+' '+part]=[m.d,m.where].join(' ')
  }
  rows.push(res)
}
console.table(rows)
