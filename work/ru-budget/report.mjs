import {readFileSync} from 'node:fs'
for(const style of process.argv.length<3?['court','festival','medieval','modern']:process.argv.slice(2)){
 const checks=JSON.parse(readFileSync(new URL('.cache/mesh-'+(process.env.OPEN?'open-':'')+(process.env.FILE?'file-':process.env.DIAGONAL?'diagonal-':'')+(process.env.SINGLE?process.env.SINGLE+'-':'')+(process.env.PROMOTED?'promoted-':'')+(process.env.FOCUS?'focus-':'')+style+'.json',import.meta.url)))
 const byKey=new Map()
 for(const check of checks)for(const [key,times] of Object.entries(check.hits)){
   let record=byKey.get(key)
   if(!record)byKey.set(key,record={values:new Set(),peak:0})
   for(const t of times)record.values.add(t)
   if(check.max[key][0]>record.peak){
     record.peak=check.max[key][0]
     record.label=[check.side,check.far?'wide':'profile',check.seed,check.photo?'photo':'plain',check.max[key][1]].join(' ')
   }
 }
 console.log(style)
 for(const [key,{peak,label,values}] of byKey){
   let list=[]
   for(const t of Array.from(values).sort((a,b)=>a-b)){
     if(list.length>0&&list.at(-1)[1]+.011>=t)list.at(-1)[1]=t
     else list.push([t,t])
   }
   console.log('  ',key,peak,label,'::',list.map(([s,e])=>s===e?s:s+'-'+e).join(','))
 }
}
