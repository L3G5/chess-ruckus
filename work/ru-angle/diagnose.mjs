// Compare left and right against still bystanders at the same six times.
import {records,metrics,overview} from './summary.mjs'
const base=[...records('first'),...records('previous').filter(s=>['first','encore'].includes(s.take))]
const trial=records('alternate')
const dirs=Object.fromEntries([-1,1].map(i=>[i,new Map(trial.filter(s=>s.audience?.side===i).map(s=>[metrics(s).id,metrics(s)]))]))
const shots=base.map(s=>({s,m:metrics(s)}))
const height={p:.91,n:1.17,b:1.19,r:1.05,q:1.36,k:1.47}
function plan(s,n=.5,front=.18,base=.08){
  let best={score:0}
  for(const other of s.extras){
    for(const [i,[x,z]] of other.points.entries()){
      if(i===2||z<.25)continue
      const block=height[other.role]-(z-front)*Math.tan(s.elev*Math.PI/180)-base
      const score=(n-Math.abs(x))*Math.min(.68,Math.max(0,block))
      const side=Math.sign(Math.abs(x)<.08?other.points[2][0]:x)||1
      if(score>best.score)best={score,who:other.square,side,x,z,block}
    }
  }
  return best
}
const cost=m=>m.lost+16*m.head+13*m.body+6*m.prop+4*m.face
for(const threshold of [.035,.05,.07,.09,.11,.13,.15,.18]){
  let active=0,fits=0,worse=0,missed=0,helps=0
  const selection=shots.map(({s,m})=>{
    const hit=plan(s)
    if(hit.score<threshold)return m
    active++
    if(hit.who!==m.by||!dirs[hit.side].has(m.id))return m
    fits++
    const out=dirs[hit.side].get(m.id)
    const other=dirs[-hit.side].get(m.id)
    if(cost(other)<cost(out)*.65&&m.lost>2200){
      missed++
      if(process.env.SHOW&&threshold===.07)console.log('wrong way',m.id,hit.who,hit.x,hit.z,'choose',-hit.side,hit.score.toFixed(2))
    }
    if(out.lost>m.lost*1.25)worse++
    if(out.lost<m.lost*.75)helps++
    return out
  })
  console.log(threshold,'active',active,'measured',fits,'better',helps,'worse',worse,'direction',missed,JSON.stringify(overview(selection)))
}
