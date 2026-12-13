import {load,save} from './harness.mjs'
const ratio=(n,m)=>m?n/m:0
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const indicate=(f,ids,n='all',d='own')=>ids.filter(k=>f[d][k]>10).map(k=>ratio(f[n][k],f[d][k]))
const perc=x=>Math.round(100*x)
const rows=[]
for(const sample of load(process.argv[2]??'angles')){
  const {key,style,yaw,elev,candidates}=sample
  const normalized=candidates.map(c=>({
    yaw:c.yaw,elev:c.elevation,delta:Math.abs(c.yaw-yaw),
    body:perc(Math.max(...c.frames.flatMap(f=>indicate(f,[0,4],'lost','alone')))),
    head:perc(Math.max(...c.frames.flatMap(f=>indicate(f,[1,5],'lost','alone')))),
    pair:perc(1-Math.min(...c.frames.flatMap(f=>indicate(f,[0,4],'alone')))),
    face:Math.round(mean(c.frames.map(f=>f.all[2]+f.all[6]))),
    aim:perc(mean(c.frames.map(f=>Math.min(...f.marks.map(m=>m.aim))))),
    hand:Math.round(mean(c.frames.map(f=>f.all[3]+f.all[7]))),
    prop:perc(mean(c.frames.flatMap(f=>indicate(f,[8]))))||0,
    lostProp:perc(Math.max(0,...c.frames.flatMap(f=>indicate(f,[8],'lost','alone')))),
    between:perc(mean(c.frames.map(f=>f.between??0))),
  }))
  const peak=k=>Math.max(1,...normalized.map(c=>c[k]))
  for(const c of normalized){
    c.score=Math.round(c.body+c.head+c.pair*.3+(.4*c.lostProp-.6*c.prop)+c.between*.8-c.aim*.22-
      35*c.face/peak('face')-12*c.hand/peak('hand')+.004*c.delta**2+.5*(c.elev-34))
    delete c.delta
  }
  const ranked=normalized.slice().sort((a,b)=>a.score-b.score)
  const best=[34,41,48,55,62].map(e=>ranked.find(c=>c.elev===e))
  console.log(key,style,yaw,elev,'best',ranked[0].yaw,ranked[0].elev)
  console.table(best.map(({yaw,elev,body,head,pair,face,aim,hand,prop,lostProp,between,score})=>[yaw,elev,body,head,pair,face,aim,hand,prop,lostProp,between,score]))
  rows.push({key,style,best,ranked})
}
save((process.argv[2]??'angles')+'-read',rows)
