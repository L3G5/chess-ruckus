// Find strong paths to the marked, closed theatre in the optional retention run.
import {readFileSync} from 'node:fs'
const h=JSON.parse(readFileSync('work/critic-long-play/.cache/refs.heapsnapshot'))
const {nodes,edges,strings}=h
const {edge_types,node_types,node_fields,edge_fields}=h.snapshot.meta
const n=node_fields.length,e=edge_fields.length,N=nodes.length/n
const reach=new Int32Array(N).fill(-1),edge=new Int32Array(N)
const start=new Int32Array(N+1)
const seq=[0],objects=[]
const kind=j=>edge_types[0][edges[j]]
const field=j=>['element','hidden'].includes(kind(j))?edges[j+1]:strings[edges[j+1]]
const name=i=>[node_types[0][nodes[i*n]],strings[nodes[i*n+1]].slice(0,75),nodes[i*n+2]].join(' ')
const nd=j=>edges[j+2]/n
for(let i=0;i<N;i++)start[i+1]=start[i]+nodes[i*n+4]*e
for(let i=0;i<N;i++)for(let j=start[i];j<start[i+1];j+=e){
  if(field(j)==='__critic_mark__')objects.push(i)
}
for(let k=0;k<seq.length;k++){
  const i=seq[k]
  for(let j=start[i];j<start[i+1];j+=e){
    const dst=nd(j)
    if(reach[dst]!==-1||kind(j)==='weak'||!dst)continue
    if(kind(j)==='internal'&&/part of key|ephemeron/i.test(field(j)))continue
    reach[dst]=i
    edge[dst]=j
    seq.push(dst)
  }
}
function path(obj){
  const a=[]
  let j=obj
  for(;j>0&&a.length<60;j=reach[j])a.unshift((reach[j]===-1?'?':kind(edge[j])+' '+field(edge[j]))+' → '+name(j))
  console.log(a.join('\n'))
}
for(const x of objects){
  path(x)
  console.log('Direct references')
  for(let i=0;i<N;i++)for(let j=start[i];j<start[i+1];j+=e){
    if(nd(j)===x&&kind(j)!=='weak')console.log(name(i),kind(j),field(j))
  }
}
