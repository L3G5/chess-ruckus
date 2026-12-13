import {records,metrics,overview} from './summary.mjs'
const paired=(a,b)=>{
  const key=s=>metrics(s).id
  const before=new Map(a.map(s=>[key(s),metrics(s)]))
  return b.map(s=>({s,after:metrics(s),before:before.get(key(s))}))
}
const games=records('live-games')
const archive=paired(games.filter(s=>s.trial==='unassisted'),games.filter(s=>s.trial==='current'))
const scene=paired([...records('first'),...records('previous')],[...new Map(records('heads').map(s=>[metrics(s).id,s])).values()])
const height={p:.91,n:1.17,b:1.19,r:1.05,q:1.36,k:1.47}
for(const {s} of [...scene,...archive]){
  if(!s.audience)continue
  const square=String.fromCharCode(97+(s.audience.square&7))+(1+(s.audience.square>>3))
  const other=s.extras.find(b=>b.square===square)
  if(!other)continue
  s.observer=other.role
  s.rating=Math.max(...other.points.slice(0,2).map(([x,z])=>z<.25?0:
    Math.max(0,.5-Math.abs(x))*Math.max(0,Math.min(.68,height[other.role]-(z-.18)*Math.tan(s.elev*Math.PI/180)-.08))))
}
for(const list of [archive,scene]){
  for(const [pawn,rest] of [[1,1],[.063,.063],[.098,.063],[.122,.063],[.135,.07],[.18,.07],[.15,.077],[.18,.079],[.18,.09]]){
    let n=0
    const m=overview(list.map(({s,after,before})=>{
      if(s.rating>=(s.observer==='p'?pawn:rest)){n++;return after}
      return before
    }))
    console.log(list.length,pawn,rest,'rate',Math.round(n/list.length*1000)/10,'body25',m.body25,'head25',m.head25,'prop25',m.prop25,'loss',m.lost)
  }
}
