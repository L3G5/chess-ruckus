import {load} from './harness.mjs'
const rows=[]
for(const key of process.argv.slice(2)){
  const data=load('sweep-'+key)
  const row={key,n:data.length}
  const frames=data.flatMap(({meta,at})=>at.map(t=>({...t,id:meta.style[0]+meta.seat+meta.seed})))
  const best=(key,fn,max=false)=>{
    const list=frames.map(f=>[fn(f),f.id,f.t]).filter(a=>Number.isFinite(a[0])).sort((a,b)=>(a[0]-b[0])*(max?-1:1))
    if(list[0])row[key]=list[0].join(' ')
  }
  best('other',f=>f.second?.others.gap)
  best('head',f=>Math.min(...(f.second?.faces??[])))
  best('body',f=>f.second?.torso?.gap)
  best('floor',f=>f.second?.low)
  best('peer',f=>f.second?.peer)
  best('grip',f=>f.t>=.64?Math.min(...(f.second?.grip??[]).slice(0,2)):null)
  best('room',f=>Math.min(...(f.room??[]).filter(a=>a.key==='p-e3').map(a=>a.gap)))
  best('queen',f=>Math.min(...(f.room??[]).filter(a=>a.key==='p-d3'||a.key==='q-e2').map(a=>a.gap)))
  rows.push(row)
}
console.table(rows)
