import {load,save} from './harness.mjs'
const [first,second]=process.argv.slice(2)
if(!first||!second)throw Error('Specify two runs')
const id=m=>[m.key,m.style,m.seed,m.seat].join('.')
const get=key=>new Map(load('sweep-'+key).map(v=>[id(v.meta),v]))
const base=get(first),next=get(second)
const round=x=>+x.toFixed(2)
const avg=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const each=(f,indices,arr='all')=>indices.reduce((s,k)=>s+f[arr][k],0)/(f.scale*f.scale)
const group={
  face:[2,6],pawn:[2],queen:[6],hand:[3,7],prop:[8],body:[0,4],
}
const rows=[],alerts=[]
for(const [name,a]of next){
  const b=base.get(name)
  if(!b)throw Error('Missing '+name)
  const mismatch=['yaw','elev','duration','s','take'].filter(k=>a.meta[k]!==b.meta[k])
  if(mismatch.length)alerts.push({name,mismatch})
  for(const f of a.at){
    if(!f.mask)continue
    const before=b.at.find(g=>g.t===f.t)?.mask
    if(!before)throw Error('Missing baseline frame '+name+f.t)
    const after=f.mask
    const row={name,style:a.meta.style,t:f.t}
    for(const [label,indices]of Object.entries(group)){
      const measure=m=>({all:each(m,indices),own:each(m,indices,'own'),lost:each(m,indices,'lost'),alone:each(m,indices,'alone'),
        crop:each(m,indices,'crop'),caption:each(m,indices,'caption')})
      row[label]={before:measure(before),after:measure(after)}
    }
    rows.push(row)
  }
}
const filters={
  all:()=>true,offer:r=>r.t<.414,swap:r=>r.t>=.414&&r.t<.51,leave:r=>r.t>=.51&&r.t<.617,
  both:r=>r.t>=.617&&r.t<.70,second:r=>r.t>=.70,full:r=>r.t>=.64&&r.t<=.802,
  ...Object.fromEntries([...new Set(rows.map(v=>v.style))].map(style=>[style,r=>r.style===style]))
}
const result={}
for(const [k,p]of Object.entries(filters)){
  const a=rows.filter(p)
  if(!a.length)continue
  const row={n:a.length}
  for(const label of Object.keys(group)){
    const area=key=>avg(a.map(f=>f[label][key].all))
    row[label]=round(100*(area('after')/area('before')-1))
  }
  for(const field of ['before','after']){
    const score=prop=>prop.alone>10?prop.lost/prop.alone:0
    row[field+'Lost']=round(100*avg(a.map(r=>score(r.prop[field]))))
    row[field+'Severe']=a.filter(r=>score(r.prop[field])>.25).length
    row[field+'Hidden']=a.filter(r=>r.prop[field].all<r.prop[field].own*.2).length
    row[field+'Crop']=a.filter(r=>r.prop[field].crop+r.prop[field].caption>3).length
  }
  result[k]=row
}
save('compare-'+first+'-'+second,{result,rows,alerts})
console.log(first,second,alerts.length,'timing or angle mismatches')
console.table(result)
