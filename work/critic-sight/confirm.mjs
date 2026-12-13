import {load,save} from './harness.mjs'
const prefix=process.env.NAME??'current'
const result={}
const ids=t=>[t.key,t.seat,t.style,t.take,t.seed].join('/')
function aggregate(list){
  const a=Array.from(new Map(list.map(t=>[ids(t),t])).values())
  return {
    n:a.length,body:a.filter(t=>t.lost>25).length,
    half:a.filter(t=>t.lost>50).length,
    head:a.filter(t=>t.head>25).length,
    prop:a.filter(t=>t.prop>25).length,
    hand:a.filter(t=>t.hand>50).length,
    sustained:a.filter(t=>t.severe>=3).length,
    gap:a.filter(t=>t.between>15).length,
    high:a.filter(t=>t.elev>54).length,
    maxYaw:Math.max(...a.map(t=>Math.abs(t.yaw))),
    maxElevation:Math.max(...a.map(t=>t.elev)),
  }
}
function loadUnique(...keys){
  const rows=keys.flatMap(k=>load('stats-'+k).a)
  return new Map(rows.map(t=>[ids(t),t]))
}
for(const size of (process.env.SIZES??'desktop,phone').split(',')){
  const before=loadUnique('full-'+size,'other-base-'+size)
  const trial=loadUnique(size==='desktop'?'view-near-desktop':'trial-near-phone','other-near-'+size)
  const now=loadUnique(prefix+'-'+size)
  for(const map of [before,trial])for(const k of map.keys())if(!now.has(k))map.delete(k)
  const deltas=[],miss=[],retro=[]
  for(const [id,t] of now){
    const p=trial.get(id)
    const b=before.get(id)
    if(!p||!b){miss.push(id);continue}
    if(Math.abs(p.yaw-t.yaw)>.01||Math.abs(p.elev-t.elev)>.01||p.duration!==t.duration){
      deltas.push({id,angles:[p.yaw,p.elev,t.yaw,t.elev],timing:[p.duration,t.duration]})
    }
    if(t.lost-b.lost>=15||t.prop-b.prop>=20)retro.push({id,body:[b.lost,t.lost],prop:[b.prop,t.prop]})
  }
  const summary={}
  for(const [name,map] of Object.entries({before,trial,now})){
    const all=[...map.values()]
    summary[name]=aggregate(all)
    for(const key of ['court','festival','medieval','modern','opening','dense','loose','edge','packed','story','first','encore']){
      summary[key+'-'+name]=aggregate(all.filter(t=>t.style===key||t.group===key||t.take===key))
    }
  }
  console.log(size)
  console.table([summary.before,summary.trial,summary.now])
  console.log('Unmatched',miss.length,'angle or duration changes',deltas.length,'obstruction regressions',retro.length)
  result[size]={summary,deltas,miss,retro}
}
save(prefix+'-confirmation',result)
