import {readFileSync} from 'node:fs'
const styles=process.argv.length>2?process.argv.slice(2):['court','festival','modern','medieval']
for(const style of styles){
 const casts=JSON.parse(readFileSync('work/ru-perfume/.cache/mesh-'+style+'.json','utf8'))
 const reduce=new Map()
 for(const {side,seed,photo,far,distance,max,hits} of casts)for(const [name,frames] of Object.entries(hits)){
   const k=[photo?'photo':'plain',name].join(' ')
   let cur=reduce.get(k)
   if(!cur)reduce.set(k,cur={frames:new Set(),max:0,id:''})
   if(cur.max<max[name][0]){cur.max=max[name][0];cur.id=[side,seed,far?'angle':'side',distance,max[name][1]].join('/')}
   for(const t of frames)cur.frames.add(Math.round(t*100))
 }
 for(const [key,{frames,max,id}] of reduce){
   const list=[]
   for(const t of [...frames].sort((a,b)=>a-b)){
     if(!list.length||t>list.at(-1)[1]+2)list.push([t,t])
     else list.at(-1)[1]=t
   }
   console.log(style,key,max,'at',id,list.map(([a,b])=>a===b?a:a+'–'+b).join(','))
 }
}
