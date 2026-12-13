import {load,save} from './harness.mjs'
const round=(n,d=3)=>+n.toFixed(d)
const mean=arr=>arr.length?round(arr.reduce((a,b)=>a+b,0)/arr.length):0
const min=arr=>arr.length?Math.min(...arr):null
const max=arr=>arr.length?Math.max(...arr):null
export function counts(data){
  const meta=[],frames=[],grip=[]
  for(const {meta:m,at} of data){
    const id=[m.key,m.style,m.seat,m.seed].join('.')
    const g={id}
    const phases=[['offer','first',0,.414],['swap','first',.414,.508],['leave','first',.508,1],['next','second',.56,1]]
    for(const [label,key,l,h]of phases){
      const valid=at.filter(f=>f[key]&&f.t>=l&&f.t<h)
      if(!valid.length)continue
      const bad=valid.filter(f=>f[key].others.gap<=0)
      const worst=valid.slice().sort((a,b)=>a[key].others.gap-b[key].others.gap)[0]
      const q=worst[key].others
      const held=valid.filter(({t})=>label==='offer'?t>=.21:label==='leave'?t<.66:label==='next'?t>=.64&&t<=.8:false)
      const gaps=held.flatMap(f=>f[key].hands?.slice(...(label==='leave'?[2,4]:[0,2]))??[])
      grip.push({id,label,worst:max(gaps),mean:mean(gaps),n:gaps.length})
      g[label]={gap:q.gap,when:worst.t,count:bad.length,who:q.name,
        deep:valid.filter(f=>f[key].others.anchor).length,
        heads:min(valid.flatMap(f=>f[key].faces??[])),range:[bad.at(0)?.t,bad.at(-1)?.t]}
    }
    meta.push(g)
    for(const {mask,t} of at){
      if(!mask)continue
      const {all,alone,own,lost,scale}=mask
      const area=(i,j)=>round(((all[i]??0)+(all[j]??0))/scale**2,1)
      const loss=(key,i)=>key[i]>40?round(1-all[i]/key[i]):null
      frames.push({id,t,stage:t<.414?'offer':t<.508?'swap':t<.611?'leave':'next',prop:area(8),faces:area(2,6),lead:area(2),queen:area(6),hands:area(3,7),propLoss:loss(alone,8),hidden:loss(own,8),lost:lost[8]})
    }
  }
  const result={}
  for(const label of ['offer','swap','leave','next','total']){
    const points=meta.flatMap(m=>Object.entries(m).filter(([k])=>k!=='id'&&(label==='total'||k===label)).map(([phase,r])=>({id:m.id,phase,...r})))
    const bad=points.filter(p=>p.count),ads=frames.filter(f=>label==='total'||f.stage===label)
    const who=points.slice().sort((a,b)=>a.gap-b.gap)[0]
    result[label]={
      flagged:new Set(bad.map(p=>p.id)).size,
      events:bad.reduce((s,r)=>s+r.count,0),deep:bad.reduce((s,r)=>s+r.deep,0),
      worst:who?.gap,at:who?.when,view:who?.id,who:who?.who,
      heads:min(points.map(p=>p.heads).filter(a=>a!==null)),
      grip:max(grip.filter(g=>label==='total'||g.label===label).map(g=>g.worst).filter(v=>v!==null)),
      faces:mean(ads.map(f=>f.faces)),hands:mean(ads.map(f=>f.hands)),
      prop:mean(ads.map(f=>f.prop)),propLoss:mean(ads.flatMap(f=>f.propLoss==null?[]:[f.propLoss])),
      vanish:ads.filter(f=>f.hidden>.9).length,
    }
  }
  return {meta,frames,grip,result}
}
if(process.argv[1].endsWith("/stats.mjs"))for(const key of process.argv.slice(2)){
  const info=counts(load('sweep-'+key))
  console.log(key)
  console.table(info.result)
  if(process.env.DETAIL)console.table(info.meta.map(({id,...row})=>({id,...Object.fromEntries(Object.entries(row).map(([k,v])=>[k,[v.gap,v.when,v.who].join('/')]))})))
  save('stats-'+key,info)
}
