import {load,save} from './harness.mjs'
const pct=x=>Math.round(x*1000)/10
const median=a=>a.slice().sort((a,b)=>a-b)[a.length>>1]
const count=a=>({
  n:a.length,
  body:a.filter(t=>t.lost>25).length,
  half:a.filter(t=>t.lost>50).length,
  head:a.filter(t=>t.head>25).length,
  prop:a.filter(t=>t.prop>25).length,
  hand:a.filter(t=>t.hand>50).length,
  sustained:a.filter(t=>t.severe>=3).length,
  gap:a.filter(t=>t.between>15).length,
  turned:a.filter(t=>t.faceAway>=3).length,
  smaller:Math.round(median(a.map(t=>t.minHeight))),
  duration:median(a.map(t=>t.duration)),
  angle55:a.filter(t=>t.elev>54).length,
})
function read(key){return load('stats-'+key).a}
const all={}
for(const size of (process.env.SIZES??'desktop,phone').split(',')){
  const otherBase=read('other-base-'+size),otherNear=read('other-near-'+size)
  const baseline=[...read('full-'+size),...otherBase.filter(x=>['first','encore'].includes(x.take))]
  const trial=[...read(size==='desktop'?'view-near-desktop':'trial-near-phone'),...otherNear.filter(x=>['first','encore'].includes(x.take))]
  const map={}
  for(const [label,views] of [['before',baseline],['trial',trial]]){
    const subsets={
      Total:views,
      Primary:views.slice(0,624),
      Remaining:views.slice(624),
      ...Object.fromEntries(['story','first','encore','enPassant','promotion'].map(v=>[v,views.filter(t=>t.take===v)])),
      ...Object.fromEntries(['opening','dense','loose','edge','packed'].map(v=>[v,views.filter(t=>t.group===v)])),
      ...Object.fromEntries(['court','festival','medieval','modern'].map(v=>[v,views.filter(t=>t.style===v)])),
    }
    for(const [name,items] of Object.entries(subsets))map[name+' '+label]=count(items)
  }
  const ordered=Object.keys(map).sort()
  console.log(size)
  console.table(ordered.map(k=>({name:k,...map[k]})))
  all[size]=map
}
save('final-summary',all)
