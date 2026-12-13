import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const records=name=>JSON.parse(readFileSync(new URL('./'+name+'.log',import.meta.url),'utf8'))
const cutoff=[180,120,12,60,180,120,12,60,140]
const pct=n=>+(n*100).toFixed(2)
export function metrics(s){
  const peak=(ids,key='lost')=>pct(Math.max(0,...s.frames.flatMap(f=>ids.map(i=>f.alone[i]>=cutoff[i]?f[key][i]/f.alone[i]:0))))
  const blocked={}
  for(const f of s.frames)for(const [key,n] of Object.entries(f.block))blocked[key]=(blocked[key]??0)+n
  const [by='',pixels=0]=Object.entries(blocked).sort(([,a],[,b])=>b-a)[0]??[]
  const total=(key,indices)=>s.frames.reduce((n,f)=>n+indices.reduce((m,i)=>m+f[key][i],0),0)
  const id=[s.style,s.key,s.seat,s.take].join('/')
  return {id,by,pixels,body:peak([0,4]),head:peak([1,5]),hand:peak([3,7]),face:peak([2,6]),prop:peak([8]),
    lost:total('lost',[0,4,8]),visible:total('all',[0,4,8]),expressions:total('all',[2,6]),props:total('all',[8]),
    crop:peak([0,4,8],'crop'),caption:peak([0,4,8],'caption')}
}
export function overview(m){
  const count=(k,v)=>m.filter(a=>a[k]>v).length
  const sum=k=>m.reduce((n,r)=>n+r[k],0)
  return {n:m.length,body25:count('body',25),body50:count('body',50),head25:count('head',25),face25:count('face',25),hand50:count('hand',50),
    prop25:count('prop',25),crop1:count('crop',1),caption1:count('caption',1),
    lost:sum('lost'),visible:sum('visible'),expressions:sum('expressions'),props:sum('props')}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const file of process.argv.slice(2)){
    const raw=file.split('+').flatMap(records)
    const data=process.env.UNIQUE?[...new Map(raw.map(s=>[metrics(s).id,s])).values()]:raw
    const all=data.map(metrics)
    console.log(file,data.filter(s=>s.audience).length,'spectators',JSON.stringify(overview(all)))
    if(!process.env.QUIET)for(const m of all.filter(r=>r.body>25||r.head>25||r.prop>25||r.crop>1||r.caption>1)){
      console.log(m.id,m.by,m.body,m.head,m.face,m.prop,m.crop,m.caption)
    }
  }
}
