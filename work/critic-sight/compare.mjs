import {load,save} from './harness.mjs'
const sort=arr=>arr.slice().sort((a,b)=>a-b)
const stats=arr=>{const a=sort(arr);return [.5,.90,1].map(p=>Math.round(a[Math.floor((a.length-1)*p)])).join('/')}
const mean=a=>a.reduce((acc,x)=>acc+x,0)/a.length
const f=(value)=>+value.toFixed(2)
const rows=[]
const keys=process.argv.slice(2)
const {a:base}=load('stats-'+keys[0])
for(const key of keys){
  const {a,result:{all:r}}=load('stats-'+key)
  if(a.length!==base.length||a.some((v,i)=>v.style!==base[i].style||v.key!==base[i].key||v.seat!==base[i].seat))throw Error('Samples do not match')
  const count=pred=>a.filter((v,i)=>pred(v,base[i])).length
  const velocity=v=>Math.abs(v.yaw)*1.5/(v.duration/1000*(v.slowCaptures&&v.take==='story'?.19:.30))
  const alerts=a.flatMap((v,i)=>{
    const b=base[i]
    if(v.lost<25&&v.prop<25&&v.hiddenProp<70)return []
    if(v.lost-b.lost<15&&v.prop-b.prop<20&&v.hiddenProp-b.hiddenProp<20)return []
    return [[v.key,v.style,v.seat,[b.lost,b.prop,b.hiddenProp],[v.lost,v.prop,v.hiddenProp]]]
  })
  const result={key,body:r.bodyAvg,lost10:r.lost10,lost25:r.lost25,severe:r.severe2,lost50:r.lost50,
    head:r.head25,face:r.expression50,hand:r.hand50,prop:r.prop25,pair:r.pair25,pairProp:r.hiddenProp50,
    back:r.between15,turned:r.faceAway2,
    yaw:stats(a.map(v=>Math.abs(v.yaw))),elev:stats(a.map(v=>v.elev)),peakYaw:stats(a.map(velocity)),
    changed:count((v,b)=>v.yaw!==b.yaw||v.elev!==b.elev),better:count((v,b)=>b.lost-v.lost>15),worse:count((v,b)=>v.lost-b.lost>15),alerts:alerts.length}
  rows.push(result)
  if(process.env.DETAIL)console.log(key,alerts)
}
console.table(rows)
save('comparisons-'+keys[0]+'-'+keys.at(-1),rows)
