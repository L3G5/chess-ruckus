import {load,save} from './harness.mjs'
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
const pct=n=>Math.round(1000*n)/10
const keys=process.argv.slice(2)
const get=k=>load(k).map(t=>({...t,frames:t.frames.filter(f=>f.q>=.26&&f.q<=.62)}))
const base=get(keys[0]),rows=[]
for (const k of keys){
  const data=get(k)
  for (const style of ['court','medieval','modern','festival','all']){
    const a=data.filter(t=>style==='all'||t.style===style)
    const b=base.filter(t=>style==='all'||t.style===style)
    const scenes=a.flatMap((v,i)=>{
      const prior=b[i]
      if(prior.key!==v.key||prior.seat!==v.seat||prior.style!==v.style)throw Error(k)
      const avg=(item,j)=>mean(item.frames.map(f=>f.all[j]/(f.scale**2)))
      const sum=(item,j)=>avg(item,j)+avg(item,j+4)
      return [{hat:sum(v,1),prevHat:sum(prior,1),face:sum(v,2),prevFace:sum(prior,2),
        hand:sum(v,3),prevHand:sum(prior,3),prop:avg(v,8),prevProp:avg(prior,8),
        weak:Math.min(avg(v,2),avg(v,6)),prevWeak:Math.min(avg(prior,2),avg(prior,6)),
        key:v.key,yaw:v.yaw,elev:v.elev,style:v.style,seat:v.seat,
      }]
    })
    const compare=(k1,k2)=>pct(mean(scenes.map(v=>v[k1]))/mean(scenes.map(v=>v[k2]))-1)
    rows.push({key:k,style,facesDelta:compare('face','prevFace'),headsDelta:compare('hat','prevHat'),
      handsDelta:compare('hand','prevHand'),propDelta:compare('prop','prevProp'),weakerFaceDelta:compare('weak','prevWeak'),
      up25:scenes.filter(v=>v.face>v.prevFace*1.25+5).length,
      down25:scenes.filter(v=>v.face<v.prevFace*.75-5).length,
      nearFlat:scenes.filter(v=>v.elev>54).length,fullyFlat:scenes.filter(v=>v.elev>57).length})
  }
}
console.table(rows.filter(v=>v.style==='all'||process.env.DETAIL))
save('readability-'+keys[0]+'-'+keys.at(-1),rows)
