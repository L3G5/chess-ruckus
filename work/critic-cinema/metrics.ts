import {readFileSync,writeFileSync} from 'node:fs'
import {sampleVictim,actionTime,clockTime,moveDuration,captureWeight} from '../choreography'
const data=(name:string)=>JSON.parse(readFileSync('work/critic-cinema/'+name+'.json','utf8'))
const base=data('theatre').filter((d:any)=>d.style==='court')
const results:any={}
for(const row of base){
  const {spec,duration}=row
  const values=[]
  for(let i=0;i<=1000;i++){
    const t=i/1000,at=actionTime(t,true)
    values.push(sampleVictim(spec,at).scale)
  }
  results[row.id]={duration,full:Math.round(duration*values.findIndex(n=>n<.99)/1000),half:Math.round(duration*values.findIndex(n=>n<=.5)/1000),gone:Math.round(duration*values.findIndex(n=>n<.003)/1000),reply:Math.round(duration*.477)}
}
const stats=(xs:number[])=>{xs.sort((a,b)=>a-b);return {min:xs[0],median:xs[Math.floor(xs.length*.5)],max:xs.at(-1)}}
console.log('Durations in ms across 30 theatre cases, seed 42')
for(const key of ['duration','full','half','gone','reply'])console.log(key,stats(Object.values(results).map((r:any)=>r[key])))
console.log('Remaining time when victim has vanished',stats(Object.values(results).map((r:any)=>r.duration-r.gone)))
console.log('From caption reply to victim half-size',stats(Object.values(results).map((r:any)=>r.half-r.reply)))
writeFileSync('work/critic-cinema/victims.json',JSON.stringify(results,null,2))
for(const pair of ['pq','kq']){
 const row=base.find((r:any)=>r.id[0]+r.id[2]===pair)
 const {spec}=row
 for(const slow of [true,false]){
   const d=Math.round(moveDuration({...spec,slow})*(slow?1:1.58))
   const times=pair==='pq'?[[.723,.803],[.64,.802]]:[[.213,.335],[.694,.764]]
   for(const [a,b] of times) {
     const x=clockTime(a,slow),y=clockTime(b,slow)
     console.log({pair,slow,d,a,b,ms:Math.round((y-x)*d),at:[x,y].map(t=>Math.round(t*d)),lens:[x,y].map(t=>captureWeight(t).toFixed(2))})
   }
 }
}
for(const view of ['theatre','live'])for(const id of ['pq','nq','nn','nr','bq']){
 const rows=data('prototype').filter((r:any)=>r.view===view&&r.id===id)
 const mean=(v:number[])=>Math.round(v.reduce((a,b)=>a+b,0)/v.length)
 console.log(view,id,[0,1].map(after=>['pixels','w','h'].map(key=>mean(rows.filter((r:any)=>+r.after===after).map((r:any)=>r[key]))).join('/')).join(' → '))
}
